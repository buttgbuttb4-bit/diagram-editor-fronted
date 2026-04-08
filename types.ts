export type ShapeType =
  | 'process'
  | 'decision'
  | 'terminator'
  | 'data'
  | 'state'
  | 'transition'
  | 'actor'
  | 'arrow-right'
  | 'arrow-left'
  | 'arrow-up'
  | 'arrow-down'
  | 'arrow-bidirectional'
  | 'curved-arrow'
  | 'dotted-arrow'
  | 'square'
  | 'circle'
  | 'triangle'
  | 'diamond'
  | 'star'
  | 'rounded-rect'
  | 'parallelogram'
  | 'hexagon'
  | 'cylinder'
  | 'cloud'
  | 'document'
  | 'cube'
  | 'trapezoid'
  | 'callout'
  | 'list'
  | 'stickman'
  | 'uml-class'
  | 'association'
  | 'aggregation'
  | 'composition'
  | 'inheritance'
  | 'dependency'
  | 'execution-occurrence'
  | 'database'
  | 'multi-value-attribute'
  | 'weak-entity'
  | 'diamond'
  // Sequence / Activity-style nodes
  | 'start-node'
  | 'end-node'
  // ERD relationship (crow's foot) connectors
  | 'erd-one-to-one'
  | 'erd-one-to-many'
  | 'erd-one-and-only-one'
  | 'erd-one-or-more'
  | 'erd-zero-or-one'
  | 'erd-zero-or-many'
  // Use case diagram
  | 'usecase-oval'
  // UML (component/module notations)
  | 'uml-component'
  | 'uml-module';

/** Connector line stroke pattern (SVG stroke-dasharray). */
export type LineStyle =
  | 'solid'
  | 'fine-dashed'
  | 'medium-dashed'
  | 'long-dashed'
  | 'double-dashed'
  | 'dash-dot'
  | 'dense-dotted'
  | 'double-dotted'
  | 'square-dotted'
  | 'spaced-dotted';

export interface Shape {
  id: string;
  type: ShapeType;
  x: number;
  y: number;
  width: number;
  height: number;
  fill: string;
  stroke: string;
  strokeWidth: number;
  text: string;
  fontSize: number;
  fontFamily: string;
  rotation: number;
  startShapeId?: string;
  endShapeId?: string;
  startPoint?: { x: number; y: number; side: 'top' | 'right' | 'bottom' | 'left' };
  endPoint?: { x: number; y: number; side: 'top' | 'right' | 'bottom' | 'left' };
  routePoints?: { x: number; y: number }[];
  startMarker?:
    | 'default'
    | 'none'
    | 'arrow'
    | 'open-arrow'
    | 'triangle'
    | 'open-triangle'
    | 'diamond'
    | 'filled-diamond'
    | 'circle'
    | 'bar'
    | 'double-bar'
    | 'crowfoot'
    | 'circle-crowfoot'
    | 'x'
    | 'dot';
  /** Dash / dot pattern for arrows & ERD / UML connectors. */
  lineStyle?: LineStyle;
  endMarker?:
    | 'default'
    | 'none'
    | 'arrow'
    | 'open-arrow'
    | 'triangle'
    | 'open-triangle'
    | 'diamond'
    | 'filled-diamond'
    | 'circle'
    | 'bar'
    | 'double-bar'
    | 'crowfoot'
    | 'circle-crowfoot'
    | 'x'
    | 'dot';
}

export interface DragItem {
  type: ShapeType;
  offsetX?: number;
  offsetY?: number;
}