import React, { useRef, useState, useEffect } from 'react';
import { Shape, ShapeType } from '../types';
import { DEFAULT_SHAPE_PROPS } from '../constants';
import { ShapeRenderer } from './ShapeRenderer';

// Utility functions for orthogonal routing
const getShapeCenter = (shape: Shape) => ({
  x: shape.x + shape.width / 2,
  y: shape.y + shape.height / 2
});

const getClosestConnectionPoint = (shape: Shape, fromPoint: { x: number; y: number }) => {
  const center = getShapeCenter(shape);
  const points = [
    { x: center.x, y: shape.y, side: 'top' as const },
    { x: shape.x + shape.width, y: center.y, side: 'right' as const },
    { x: center.x, y: shape.y + shape.height, side: 'bottom' as const },
    { x: shape.x, y: center.y, side: 'left' as const }
  ];

  return points.reduce((closest, point) => {
    const dist = Math.sqrt(Math.pow(point.x - fromPoint.x, 2) + Math.pow(point.y - fromPoint.y, 2));
    const closestDist = Math.sqrt(Math.pow(closest.x - fromPoint.x, 2) + Math.pow(closest.y - fromPoint.y, 2));
    return dist < closestDist ? point : closest;
  });
};

const calculateOrthogonalRoute = (start: { x: number; y: number }, end: { x: number; y: number }) => {
  const route: { x: number; y: number }[] = [start];
  
  // Manhattan routing with one intermediate point
  const midX = start.x + (end.x - start.x) / 2;
  const midY = start.y + (end.y - start.y) / 2;
  
  // Prefer horizontal-first routing
  if (Math.abs(end.x - start.x) > Math.abs(end.y - start.y)) {
    route.push({ x: midX, y: start.y });
    route.push({ x: midX, y: end.y });
  } else {
    route.push({ x: start.x, y: midY });
    route.push({ x: end.x, y: midY });
  }
  
  route.push(end);
  return route;
};

interface CanvasProps {
  shapes: Shape[];
  onAddShape: (shape: Shape) => void;
  onSelectShape: (id: string | null) => void;
  onUpdateShape: (id: string, updates: Partial<Shape>) => void;
  selectedId: string | null;
  zoom: number;
}

export const Canvas: React.FC<CanvasProps> = ({ shapes, selectedId, onSelectShape, onUpdateShape, onAddShape, zoom }) => {
  const canvasRef = useRef<HTMLDivElement>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [resizingId, setResizingId] = useState<string | null>(null);
  const [resizeHandle, setResizeHandle] = useState<string | null>(null);
  const [resizeStart, setResizeStart] = useState({
    x: 0,
    y: 0,
    width: 0,
    height: 0,
    originX: 0,
    originY: 0,
    routePoints: null as { x: number; y: number }[] | null,
  });
  const [dragOffset, setDragOffset] = useState({
    x: 0,
    y: 0
  });

  // Track drag origin so we can translate connector routePoints together with the shape.
  const [dragStart, setDragStart] = useState<{ x: number; y: number } | null>(null);

  // Document inline text-edit mode:
  // - double click the document shape -> hide document icon and show only textarea
  // - double click inside textarea -> show document shape again
  const [docTextModeId, setDocTextModeId] = useState<string | null>(null);

  const isConnector = (t: ShapeType) =>
    t.startsWith('arrow') ||
    ([
      'association',
      'aggregation',
      'composition',
      'inheritance',
      'dependency',
      'dotted-arrow',
      'erd-one-to-one',
      'erd-one-to-many',
      'erd-one-and-only-one',
      'erd-one-or-more',
      'erd-zero-or-one',
      'erd-zero-or-many',
    ] as ShapeType[]).includes(t);

  /**
   * Path endpoints in shape-local px — must match ShapeRenderer mapping:
   * viewBox coords = ((p - shapeOrigin) / size) * 100, SVG uses preserveAspectRatio="none"
   * so pixel pos = (viewBox/100) * size = p - shapeOrigin.
   */
  const getConnectorHandlePositions = (shape: Shape) => {
    const rp = shape.routePoints;
    if (!rp || rp.length < 2) {
      return {
        start: { x: 0, y: shape.height / 2 },
        end: { x: shape.width, y: shape.height / 2 },
      };
    }
    const sx = shape.x;
    const sy = shape.y;
    return {
      start: { x: rp[0].x - sx, y: rp[0].y - sy },
      end: { x: rp[rp.length - 1].x - sx, y: rp[rp.length - 1].y - sy },
    };
  };

  const moveEndpoint = (
    pts: { x: number; y: number }[],
    endpointIndex: 0 | 'last',
    dx: number,
    dy: number
  ) => {
    if (pts.length < 2) return pts;
    const idx = endpointIndex === 0 ? 0 : pts.length - 1;
    const adjIdx = endpointIndex === 0 ? 1 : pts.length - 2;
    const p = { ...pts[idx] };
    const adj = { ...pts[adjIdx] };

    // preserve orthogonal first/last segment when possible
    if (p.x === adj.x) {
      // vertical segment at the endpoint
      p.y += dy;
      p.x += dx;
      adj.x += dx;
    } else if (p.y === adj.y) {
      // horizontal segment at the endpoint
      p.x += dx;
      p.y += dy;
      adj.y += dy;
    } else {
      // fallback: move endpoint freely
      p.x += dx;
      p.y += dy;
    }

    const next = pts.slice();
    next[idx] = p;
    next[adjIdx] = adj;
    return next;
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const type = e.dataTransfer.getData('application/react-diagram-type') as ShapeType;
    if (!type || !canvasRef.current) return;

    const rect = canvasRef.current.getBoundingClientRect();
    const scale = zoom / 100;
    
    const x = (e.clientX - rect.left) / scale;
    const y = (e.clientY - rect.top) / scale;

    const isArrow =
      type.startsWith('arrow') ||
      [
        'association',
        'aggregation',
        'composition',
        'inheritance',
        'dependency',
        'dotted-arrow',
        'erd-one-to-one',
        'erd-one-to-many',
        'erd-one-and-only-one',
        'erd-one-or-more',
        'erd-zero-or-one',
        'erd-zero-or-many',
      ].includes(type);

    const newShape: Shape = {
      id: Date.now().toString(),
      type,
      x: x - (DEFAULT_SHAPE_PROPS.width / 2),
      y: y - (DEFAULT_SHAPE_PROPS.height / 2),
      ...DEFAULT_SHAPE_PROPS,
      text:
        type === 'list'
          ? 'List\nItem 1\nItem 2\nItem 3'
          : isArrow
            ? ''
            : 'Text',
      fill: isArrow ? DEFAULT_SHAPE_PROPS.stroke : DEFAULT_SHAPE_PROPS.fill,
    };

    // Adjust defaults for arrows and smaller shapes
    if (isArrow) {
        newShape.height = 100;
        newShape.width = 100;
        newShape.fill = 'none';

        let start: { x: number; y: number };
        let end: { x: number; y: number };
        if (type === 'arrow-up') {
          start = { x: newShape.x + 50, y: newShape.y + newShape.height };
          end = { x: newShape.x + 50, y: newShape.y };
        } else if (type === 'arrow-down') {
          start = { x: newShape.x + 50, y: newShape.y };
          end = { x: newShape.x + 50, y: newShape.y + newShape.height };
        } else {
          start = { x: newShape.x, y: newShape.y + 50 };
          end = { x: newShape.x + newShape.width, y: newShape.y + 50 };
        }
        newShape.routePoints = calculateOrthogonalRoute(start, end);
        if (type === 'dependency') {
          newShape.lineStyle = 'medium-dashed';
        } else if (type === 'dotted-arrow') {
          newShape.lineStyle = 'dense-dotted';
        }
    } else if (['circle', 'square', 'star', 'triangle', 'actor', 'stickman', 'cube', 'cylinder', 'start-node', 'end-node'].includes(type)) {
        newShape.width = 80;
        newShape.height = 80;
    } else if (type === 'usecase-oval') {
        newShape.width = 140;
        newShape.height = 80;
    }

    onAddShape(newShape);
    onSelectShape(newShape.id);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  };

  const startDrag = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const shape = shapes.find(s => s.id === id);
    if (!shape) return;

    // While editing document text, don't allow dragging the shape.
    if (docTextModeId === id && shape.type === 'document') return;

    // Don't drag if clicking on resize handle
    if ((e.target as HTMLElement).classList.contains('resize-handle')) return;

    onSelectShape(id);
    setDraggingId(id);
    setDragStart({ x: shape.x, y: shape.y });
    
    // Calculate offset from the top-left of the shape
    // Event client coordinates need to be adjusted by zoom
    const scale = zoom / 100;
    const rect = canvasRef.current!.getBoundingClientRect();
    const mouseX = (e.clientX - rect.left) / scale;
    const mouseY = (e.clientY - rect.top) / scale;

    setDragOffset({
      x: mouseX - shape.x,
      y: mouseY - shape.y
    });
  };

  const startResize = (e: React.MouseEvent, id: string, handle: string) => {
    e.stopPropagation();
    const shape = shapes.find(s => s.id === id);
    if (!shape) return;

    // While editing document text, don't allow resizing.
    if (docTextModeId === id && shape.type === 'document') return;
    // Resize both connectors (route endpoints) and regular shapes (bounding box).
    // For document text edit mode, resizing is disabled above.
    const canResize = true;
    if (!canResize) return;

    onSelectShape(id);
    setResizingId(id);
    setResizeHandle(handle);
    
    const scale = zoom / 100;
    const rect = canvasRef.current!.getBoundingClientRect();
    const mouseX = (e.clientX - rect.left) / scale;
    const mouseY = (e.clientY - rect.top) / scale;

    setResizeStart({
      x: mouseX,
      y: mouseY,
      width: shape.width,
      height: shape.height,
      originX: shape.x,
      originY: shape.y,
      routePoints: shape.routePoints ? shape.routePoints.map(p => ({ ...p })) : null,
    });
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (draggingId && !resizingId && canvasRef.current) {
        const rect = canvasRef.current.getBoundingClientRect();
        const scale = zoom / 100;
        const mouseX = (e.clientX - rect.left) / scale;
        const mouseY = (e.clientY - rect.top) / scale;
        
        // Smooth movement, no snapping
        const newX = mouseX - dragOffset.x;
        const newY = mouseY - dragOffset.y;

        const draggingShape = shapes.find(s => s.id === draggingId) || null;
        if (draggingShape && draggingShape.routePoints && isConnector(draggingShape.type) && dragStart) {
          const dx = newX - dragStart.x;
          const dy = newY - dragStart.y;
          const newRoute = draggingShape.routePoints.map(p => ({ x: p.x + dx, y: p.y + dy }));
          onUpdateShape(draggingId, { x: newX, y: newY, routePoints: newRoute });
        } else {
          onUpdateShape(draggingId, { x: newX, y: newY });
        }
      } else if (resizingId && canvasRef.current) {
        const rect = canvasRef.current.getBoundingClientRect();
        const scale = zoom / 100;
        const mouseX = (e.clientX - rect.left) / scale;
        const mouseY = (e.clientY - rect.top) / scale;
        
        const deltaX = mouseX - resizeStart.x;
        const deltaY = mouseY - resizeStart.y;

        // For connectors, left/right handles should edit endpoints (routePoints),
        // not resize the whole bounding box.
        if (resizeStart.routePoints && (resizeHandle === 'left' || resizeHandle === 'right')) {
          // Move first/last vertex (preserves Z / multi-segment routes; does not replace with a new 2-point route).
          let pts = resizeStart.routePoints.map(p => ({ ...p }));
          pts =
            resizeHandle === 'left'
              ? moveEndpoint(pts, 0, deltaX, deltaY)
              : moveEndpoint(pts, 'last', deltaX, deltaY);

          const xs = pts.map(p => p.x);
          const ys = pts.map(p => p.y);
          const minX = Math.min(...xs);
          const maxX = Math.max(...xs);
          const minY = Math.min(...ys);
          const maxY = Math.max(...ys);

          onUpdateShape(resizingId, {
            routePoints: pts,
            x: minX,
            y: minY,
            width: Math.max(20, maxX - minX),
            height: Math.max(20, maxY - minY),
          });
          return;
        }
        
        let newWidth = resizeStart.width;
        let newHeight = resizeStart.height;
        let newX = resizeStart.originX;
        let newY = resizeStart.originY;
        
        if (resizeHandle === 'bottom-right') {
          newWidth = Math.max(100, resizeStart.width + deltaX);
          newHeight = Math.max(80, resizeStart.height + deltaY);
        } else if (resizeHandle === 'bottom-left') {
          const minW = 100;
          const proposedWidth = resizeStart.width - deltaX;
          newWidth = Math.max(minW, proposedWidth);
          const rightEdge = resizeStart.originX + resizeStart.width;
          newX = rightEdge - newWidth;

          newHeight = Math.max(80, resizeStart.height + deltaY);
        } else if (resizeHandle === 'top-right') {
          const minH = 80;
          newWidth = Math.max(100, resizeStart.width + deltaX);

          const proposedHeight = resizeStart.height - deltaY;
          newHeight = Math.max(minH, proposedHeight);
          const bottomEdge = resizeStart.originY + resizeStart.height;
          newY = bottomEdge - newHeight;
        } else if (resizeHandle === 'top-left') {
          const minW = 100;
          const minH = 80;
          const proposedWidth = resizeStart.width - deltaX;
          const proposedHeight = resizeStart.height - deltaY;
          newWidth = Math.max(minW, proposedWidth);
          newHeight = Math.max(minH, proposedHeight);

          const rightEdge = resizeStart.originX + resizeStart.width;
          const bottomEdge = resizeStart.originY + resizeStart.height;
          newX = rightEdge - newWidth;
          newY = bottomEdge - newHeight;
        } else if (resizeHandle === 'left') {
          // Resize from left edge only:
          // keep right edge fixed, update x and width
          const minW = 100;
          const proposedWidth = resizeStart.width - deltaX;
          newWidth = Math.max(minW, proposedWidth);

          const rightEdge = resizeStart.originX + resizeStart.width;
          const newX = rightEdge - newWidth;

          // Also translate vertically with the mouse (as requested)
          const newY = resizeStart.originY + deltaY;

          onUpdateShape(resizingId, { x: newX, y: newY, width: newWidth, height: resizeStart.height });
          return;
        } else if (resizeHandle === 'right') {
          // Resize from right edge only:
          // keep left edge fixed, update width; translate vertically with mouse
          const minW = 100;
          newWidth = Math.max(minW, resizeStart.width + deltaX);
          const newY = resizeStart.originY + deltaY;

          onUpdateShape(resizingId, { x: resizeStart.originX, y: newY, width: newWidth, height: resizeStart.height });
          return;
        } else if (resizeHandle === 'center') {
          const minH = 40;
          const proposedHeight = resizeStart.height + deltaY * 2;
          newHeight = Math.max(minH, proposedHeight);
          const newY = resizeStart.originY + (resizeStart.height - newHeight) / 2;

          // Connectors: scale route vertically around the old box center so geometry stays inside the new bounds.
          if (resizeStart.routePoints && resizeStart.routePoints.length >= 2) {
            const cy = resizeStart.originY + resizeStart.height / 2;
            const scaleY = newHeight / resizeStart.height;
            const newRoute = resizeStart.routePoints.map(p => ({
              x: p.x,
              y: cy + (p.y - cy) * scaleY,
            }));
            onUpdateShape(resizingId, {
              x: resizeStart.originX,
              y: newY,
              width: resizeStart.width,
              height: newHeight,
              routePoints: newRoute,
            });
            return;
          }

          onUpdateShape(resizingId, { x: resizeStart.originX, y: newY, width: resizeStart.width, height: newHeight });
          return;
        }
        
        onUpdateShape(resizingId, { x: newX, y: newY, width: newWidth, height: newHeight });
      }
    };

    const handleMouseUp = () => {
      setDraggingId(null);
      setDragStart(null);
      setResizingId(null);
      setResizeHandle(null);
    };

    if (draggingId || resizingId) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [draggingId, resizingId, dragOffset, resizeStart, resizeHandle, onUpdateShape, zoom]);

  // Click background to deselect
  const handleCanvasClick = (e: React.MouseEvent) => {
      if (e.target === canvasRef.current) {
          onSelectShape(null);
      }
  };

  return (
    <div 
        className="flex-1 bg-background-light relative overflow-hidden" 
        style={{ 
            backgroundImage: 'radial-gradient(circle, #cbd5e1 1px, transparent 1px)', 
            backgroundSize: `${20 * (zoom/100)}px ${20 * (zoom/100)}px`,
            backgroundPosition: '10px 10px'
        }}
    >
        {/* Render area with zoom transform */}
        <div 
            ref={canvasRef}
            className="absolute top-0 left-0 w-full h-full transform-origin-top-left"
            onDrop={handleDrop} 
            onDragOver={handleDragOver}
            onMouseDown={handleCanvasClick}
            style={{ 
                transform: `scale(${zoom / 100})`, 
                width: `${10000 / (zoom / 100)}%`, // Hack to make drop area large enough
                height: `${10000 / (zoom / 100)}%` 
            }}
        >
            {shapes.map(shape => (
                <div
                    key={shape.id}
                    className="absolute group"
                    style={{
                        left: shape.x,
                        top: shape.y,
                        width: shape.width,
                        height: shape.height,
                        transform: `rotate(${shape.rotation}deg)`,
                        cursor: draggingId === shape.id ? 'grabbing' : 'grab',
                        zIndex: selectedId === shape.id ? 10 : 1,
                    }}
                    onMouseDown={(e) => startDrag(e, shape.id)}
                    onDoubleClick={(e) => {
                      e.stopPropagation();
                      if (shape.type !== 'document') return;
                      onSelectShape(shape.id);
                      setDocTextModeId(shape.id);
                    }}
                >
                    {docTextModeId === shape.id && shape.type === 'document' ? (
                      <textarea
                        value={shape.text}
                        onChange={(e) => onUpdateShape(shape.id, { text: e.target.value })}
                        onMouseDown={(e) => e.stopPropagation()}
                        onDoubleClick={(e) => {
                          e.stopPropagation();
                          setDocTextModeId(null);
                        }}
                        style={{
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          width: '100%',
                          height: '80%',
                          border: 'none',
                          outline: 'none',
                          resize: 'none',
                          backgroundColor: 'transparent',
                          color: shape.stroke,
                          fontFamily: shape.fontFamily,
                          fontSize: `${shape.fontSize}px`,
                          lineHeight: 1.2,
                          padding: 0,
                          margin: 0,
                          overflow: 'auto',
                        }}
                      />
                    ) : (
                      <ShapeRenderer shape={shape} />
                    )}
                    
                    {/* Connectors: start + end handles on route vertices (matches SVG mapping) */}
                    {selectedId === shape.id && isConnector(shape.type) && (() => {
                      const h = getConnectorHandlePositions(shape);
                      const knob = (pos: { x: number; y: number }) => ({
                        position: 'absolute' as const,
                        left: `${pos.x}px`,
                        top: `${pos.y}px`,
                        width: '8px',
                        height: '8px',
                        cursor: 'move' as const,
                        backgroundColor: 'white',
                        border: '2px solid #137fec',
                        zIndex: 1000,
                        pointerEvents: 'auto' as const,
                        transform: 'translate(-50%, -50%)',
                      });
                      return (
                        <>
                          <div
                            className="resize-handle"
                            style={knob(h.start)}
                            title="Path start"
                            onMouseDown={(e) => {
                              e.stopPropagation();
                              startResize(e, shape.id, 'left');
                            }}
                          />
                          <div
                            className="resize-handle"
                            style={knob(h.end)}
                            title="Path end"
                            onMouseDown={(e) => {
                              e.stopPropagation();
                              startResize(e, shape.id, 'right');
                            }}
                          />
                        </>
                      );
                    })()}
                    {selectedId === shape.id && !isConnector(shape.type) && docTextModeId !== shape.id && (
                        <div className="absolute" style={{ inset: 0, pointerEvents: 'none' }}>
                            {/* Corner Resize Handles (basic + UML + state/use-case) */}
                            <div
                                className="resize-handle"
                                style={{ position: 'absolute', top: '-4px', left: '-4px', width: '8px', height: '8px', cursor: 'nw-resize', backgroundColor: 'white', border: '1px solid #137fec', zIndex: 1000, pointerEvents: 'auto' }}
                                onMouseDown={(e) => startResize(e, shape.id, 'top-left')}
                            />
                            <div
                                className="resize-handle"
                                style={{ position: 'absolute', top: '-4px', right: '-4px', width: '8px', height: '8px', cursor: 'ne-resize', backgroundColor: 'white', border: '1px solid #137fec', zIndex: 1000, pointerEvents: 'auto' }}
                                onMouseDown={(e) => startResize(e, shape.id, 'top-right')}
                            />
                            <div
                                className="resize-handle"
                                style={{ position: 'absolute', bottom: '-4px', left: '-4px', width: '8px', height: '8px', cursor: 'sw-resize', backgroundColor: 'white', border: '1px solid #137fec', zIndex: 1000, pointerEvents: 'auto' }}
                                onMouseDown={(e) => startResize(e, shape.id, 'bottom-left')}
                            />
                            <div
                                className="resize-handle"
                                style={{ position: 'absolute', bottom: '-4px', right: '-4px', width: '8px', height: '8px', cursor: 'se-resize', backgroundColor: 'white', border: '1px solid #137fec', zIndex: 1000, pointerEvents: 'auto' }}
                                onMouseDown={(e) => startResize(e, shape.id, 'bottom-right')}
                            />
                        </div>
                    )}
                </div>
            ))}
            
            {shapes.length === 0 && (
                 <div className="absolute inset-0 flex items-center justify-center pointer-events-none" style={{ transform: `scale(${100/zoom})` }}> {/* Counter scale to keep text readable */}
                    <div className="flex flex-col items-center justify-center gap-4 text-center">
                        <span className="material-symbols-outlined text-slate-300 !text-8xl">space_dashboard</span>
                        <h3 className="text-xl font-semibold text-slate-700">Empty Canvas</h3>
                    </div>
                </div>
            )}
        </div>
    </div>
  );
};