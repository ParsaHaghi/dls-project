/**
 * German Learning RPG MVP - Zero-Dependency Headless Canvas Mock Stub
 * 
 * Provides an in-memory CanvasRenderingContext2D and HTMLCanvasElement stub
 * recording all 2D draw calls, transformations, paths, and text blits.
 * Enables 100% headless test execution in Node.js 24+ without native C++ canvas bindings.
 */

/**
 * Mock Canvas Gradient object supporting linear and radial color stops.
 */
export class MockCanvasGradient {
  /**
   * @param {'linear'|'radial'} type
   * @param {Object} params
   */
  constructor(type, params) {
    this.type = type;
    this.params = params;
    this.stops = [];
  }

  /**
   * Adds a color stop to the gradient.
   * @param {number} offset (0.0 to 1.0)
   * @param {string} color CSS color string
   */
  addColorStop(offset, color) {
    this.stops.push({
      offset: Number(offset),
      color: String(color)
    });
  }
}

/**
 * Mock Canvas Pattern object.
 */
export class MockCanvasPattern {
  /**
   * @param {any} image
   * @param {string} [repetition='repeat']
   */
  constructor(image, repetition = 'repeat') {
    this.image = image;
    this.repetition = repetition;
  }
}

/**
 * Mock ImageData container for pixel manipulation.
 */
export class MockImageData {
  /**
   * @param {number} width
   * @param {number} height
   * @param {Uint8ClampedArray} [data=null]
   */
  constructor(width, height, data = null) {
    this.width = Math.max(1, Math.floor(width));
    this.height = Math.max(1, Math.floor(height));
    this.data = data || new Uint8ClampedArray(this.width * this.height * 4);
  }
}

export class MockCanvasRenderingContext2D {
  /**
   * @param {MockHTMLCanvasElement} [canvas=null]
   */
  constructor(canvas = null) {
    this.canvas = canvas || { width: 640, height: 480 };
    this.drawCalls = [];

    // Styling & Drawing State
    this.fillStyle = '#000000';
    this.strokeStyle = '#000000';
    this.lineWidth = 1;
    this.font = '10px sans-serif';
    this.textAlign = 'start';
    this.textBaseline = 'alphabetic';
    this.globalAlpha = 1.0;
    this._globalCompositeOperation = 'source-over';
    this._filter = 'none';
    this.imageSmoothingEnabled = true;
    this.shadowColor = 'transparent';
    this.shadowBlur = 0;
    this.shadowOffsetX = 0;
    this.shadowOffsetY = 0;

    // Transform Matrix Stack
    this._transformStack = [];
    this._currentTransform = { x: 0, y: 0, scaleX: 1, scaleY: 1 };
  }

  // ---------------------------------------------------------------------------
  // Composite & Filter Properties
  // ---------------------------------------------------------------------------
  get globalCompositeOperation() {
    return this._globalCompositeOperation;
  }

  set globalCompositeOperation(val) {
    this._globalCompositeOperation = String(val);
    this.drawCalls.push({ op: 'setGlobalCompositeOperation', value: String(val) });
  }

  get filter() {
    return this._filter;
  }

  set filter(val) {
    this._filter = String(val);
    this.drawCalls.push({ op: 'setFilter', value: String(val) });
  }

  // ---------------------------------------------------------------------------
  // Canvas State Stack (save / restore)
  // ---------------------------------------------------------------------------
  save() {
    this.drawCalls.push({ op: 'save' });
    this._transformStack.push({
      fillStyle: this.fillStyle,
      strokeStyle: this.strokeStyle,
      lineWidth: this.lineWidth,
      font: this.font,
      textAlign: this.textAlign,
      textBaseline: this.textBaseline,
      globalAlpha: this.globalAlpha,
      globalCompositeOperation: this._globalCompositeOperation,
      filter: this._filter,
      imageSmoothingEnabled: this.imageSmoothingEnabled,
      shadowColor: this.shadowColor,
      shadowBlur: this.shadowBlur,
      shadowOffsetX: this.shadowOffsetX,
      shadowOffsetY: this.shadowOffsetY,
      transform: { ...this._currentTransform }
    });
  }

  restore() {
    this.drawCalls.push({ op: 'restore' });
    if (this._transformStack.length > 0) {
      const state = this._transformStack.pop();
      this.fillStyle = state.fillStyle;
      this.strokeStyle = state.strokeStyle;
      this.lineWidth = state.lineWidth;
      this.font = state.font;
      this.textAlign = state.textAlign;
      this.textBaseline = state.textBaseline;
      this.globalAlpha = state.globalAlpha;
      this._globalCompositeOperation = state.globalCompositeOperation || 'source-over';
      this._filter = state.filter || 'none';
      this.imageSmoothingEnabled = state.imageSmoothingEnabled;
      this.shadowColor = state.shadowColor || 'transparent';
      this.shadowBlur = state.shadowBlur || 0;
      this.shadowOffsetX = state.shadowOffsetX || 0;
      this.shadowOffsetY = state.shadowOffsetY || 0;
      this._currentTransform = { ...state.transform };
    }
  }

  // ---------------------------------------------------------------------------
  // Transformations
  // ---------------------------------------------------------------------------
  translate(x, y) {
    this.drawCalls.push({ op: 'translate', x, y });
    this._currentTransform.x += x;
    this._currentTransform.y += y;
  }

  scale(sx, sy) {
    this.drawCalls.push({ op: 'scale', sx, sy });
    this._currentTransform.scaleX *= sx;
    this._currentTransform.scaleY *= sy;
  }

  rotate(angle) {
    this.drawCalls.push({ op: 'rotate', angle });
  }

  setTransform(a, b, c, d, e, f) {
    this.drawCalls.push({ op: 'setTransform', a, b, c, d, e, f });
  }

  resetTransform() {
    this.drawCalls.push({ op: 'resetTransform' });
    this._currentTransform = { x: 0, y: 0, scaleX: 1, scaleY: 1 };
  }

  // ---------------------------------------------------------------------------
  // Rectangles & Clearing
  // ---------------------------------------------------------------------------
  fillRect(x, y, w, h) {
    this.drawCalls.push({
      op: 'fillRect',
      x,
      y,
      w,
      h,
      fillStyle: this.fillStyle,
      alpha: this.globalAlpha,
      globalCompositeOperation: this._globalCompositeOperation
    });
  }

  strokeRect(x, y, w, h) {
    this.drawCalls.push({
      op: 'strokeRect',
      x,
      y,
      w,
      h,
      strokeStyle: this.strokeStyle,
      lineWidth: this.lineWidth
    });
  }

  clearRect(x, y, w, h) {
    this.drawCalls.push({
      op: 'clearRect',
      x,
      y,
      w,
      h
    });
  }

  // ---------------------------------------------------------------------------
  // Path Operations
  // ---------------------------------------------------------------------------
  beginPath() {
    this.drawCalls.push({ op: 'beginPath' });
  }

  closePath() {
    this.drawCalls.push({ op: 'closePath' });
  }

  moveTo(x, y) {
    this.drawCalls.push({ op: 'moveTo', x, y });
  }

  lineTo(x, y) {
    this.drawCalls.push({ op: 'lineTo', x, y });
  }

  arc(x, y, radius, startAngle = 0, endAngle = Math.PI * 2, counterclockwise = false) {
    this.drawCalls.push({
      op: 'arc',
      x,
      y,
      radius,
      startAngle,
      endAngle,
      counterclockwise
    });
  }

  ellipse(x, y, radiusX, radiusY, rotation = 0, startAngle = 0, endAngle = Math.PI * 2, counterclockwise = false) {
    this.drawCalls.push({
      op: 'ellipse',
      x,
      y,
      radiusX,
      radiusY,
      rotation,
      startAngle,
      endAngle,
      counterclockwise
    });
  }

  roundRect(x, y, w, h, radii = 0) {
    this.drawCalls.push({
      op: 'roundRect',
      x,
      y,
      w,
      h,
      radii
    });
  }

  bezierCurveTo(cp1x, cp1y, cp2x, cp2y, x, y) {
    this.drawCalls.push({
      op: 'bezierCurveTo',
      cp1x,
      cp1y,
      cp2x,
      cp2y,
      x,
      y
    });
  }

  quadraticCurveTo(cpx, cpy, x, y) {
    this.drawCalls.push({
      op: 'quadraticCurveTo',
      cpx,
      cpy,
      x,
      y
    });
  }

  rect(x, y, w, h) {
    this.drawCalls.push({ op: 'rect', x, y, w, h });
  }

  clip(fillRule = 'nonzero') {
    this.drawCalls.push({ op: 'clip', fillRule });
  }

  fill(fillRule = 'nonzero') {
    this.drawCalls.push({
      op: 'fill',
      fillStyle: this.fillStyle,
      fillRule,
      globalCompositeOperation: this._globalCompositeOperation
    });
  }

  stroke() {
    this.drawCalls.push({
      op: 'stroke',
      strokeStyle: this.strokeStyle,
      lineWidth: this.lineWidth
    });
  }

  // ---------------------------------------------------------------------------
  // Gradients & Patterns
  // ---------------------------------------------------------------------------
  createRadialGradient(x0, y0, r0, x1, y1, r1) {
    const grad = new MockCanvasGradient('radial', { x0, y0, r0, x1, y1, r1 });
    const call = {
      op: 'createRadialGradient',
      x0,
      y0,
      r0,
      x1,
      y1,
      r1,
      gradient: grad,
      get stops() {
        return grad.stops;
      },
      addColorStop(offset, color) {
        grad.addColorStop(offset, color);
      }
    };
    this.drawCalls.push(call);
    return grad;
  }

  createLinearGradient(x0, y0, x1, y1) {
    const grad = new MockCanvasGradient('linear', { x0, y0, x1, y1 });
    const call = {
      op: 'createLinearGradient',
      x0,
      y0,
      x1,
      y1,
      gradient: grad,
      get stops() {
        return grad.stops;
      },
      addColorStop(offset, color) {
        grad.addColorStop(offset, color);
      }
    };
    this.drawCalls.push(call);
    return grad;
  }

  createPattern(image, repetition = 'repeat') {
    const pattern = new MockCanvasPattern(image, repetition);
    this.drawCalls.push({
      op: 'createPattern',
      image,
      repetition,
      pattern
    });
    return pattern;
  }

  // ---------------------------------------------------------------------------
  // Pixel Data Manipulation
  // ---------------------------------------------------------------------------
  createImageData(swOrImageData, sh) {
    if (typeof swOrImageData === 'object' && swOrImageData !== null) {
      return new MockImageData(swOrImageData.width, swOrImageData.height);
    }
    return new MockImageData(swOrImageData, sh);
  }

  getImageData(sx, sy, sw, sh) {
    this.drawCalls.push({ op: 'getImageData', sx, sy, sw, sh });
    return new MockImageData(sw, sh);
  }

  putImageData(imageData, dx, dy, dirtyX = 0, dirtyY = 0, dirtyWidth = null, dirtyHeight = null) {
    this.drawCalls.push({
      op: 'putImageData',
      imageData,
      dx,
      dy,
      dirtyX,
      dirtyY,
      dirtyWidth: dirtyWidth ?? (imageData ? imageData.width : 0),
      dirtyHeight: dirtyHeight ?? (imageData ? imageData.height : 0)
    });
  }

  // ---------------------------------------------------------------------------
  // Text Drawing
  // ---------------------------------------------------------------------------
  fillText(text, x, y, maxWidth) {
    this.drawCalls.push({
      op: 'fillText',
      text: String(text),
      x,
      y,
      maxWidth,
      fillStyle: this.fillStyle,
      font: this.font,
      textAlign: this.textAlign
    });
  }

  strokeText(text, x, y, maxWidth) {
    this.drawCalls.push({
      op: 'strokeText',
      text: String(text),
      x,
      y,
      maxWidth,
      strokeStyle: this.strokeStyle,
      font: this.font
    });
  }

  measureText(text) {
    const str = String(text);
    return {
      width: str.length * 8,
      actualBoundingBoxAscent: 10,
      actualBoundingBoxDescent: 2
    };
  }

  // ---------------------------------------------------------------------------
  // Image / Canvas Blitting
  // ---------------------------------------------------------------------------
  drawImage(image, ...args) {
    if (args.length === 2) {
      // drawImage(image, dx, dy)
      const [dx, dy] = args;
      this.drawCalls.push({ op: 'drawImage', image, dx, dy });
    } else if (args.length === 4) {
      // drawImage(image, dx, dy, dw, dh)
      const [dx, dy, dw, dh] = args;
      this.drawCalls.push({ op: 'drawImage', image, dx, dy, dw, dh });
    } else if (args.length === 8) {
      // drawImage(image, sx, sy, sw, sh, dx, dy, dw, dh)
      const [sx, sy, sw, sh, dx, dy, dw, dh] = args;
      this.drawCalls.push({ op: 'drawImage', image, sx, sy, sw, sh, dx, dy, dw, dh });
    }
  }

  // ---------------------------------------------------------------------------
  // Inspection & Helper Utilities
  // ---------------------------------------------------------------------------
  clearDrawCalls() {
    this.drawCalls = [];
  }

  getDrawCalls() {
    return [...this.drawCalls];
  }

  hasDrawOp(opName) {
    return this.drawCalls.some(call => call.op === opName);
  }

  findDrawCalls(opName) {
    return this.drawCalls.filter(call => call.op === opName);
  }

  countDrawOps(opName) {
    return this.drawCalls.filter(call => call.op === opName).length;
  }
}

/**
 * Headless HTMLCanvasElement stub
 */
export class MockHTMLCanvasElement {
  /**
   * @param {number} [width=640]
   * @param {number} [height=480]
   */
  constructor(width = 640, height = 480) {
    this.width = width;
    this.height = height;
    this.style = {};
    this.className = '';
    this.id = '';
    this._listeners = new Map();
    this._context2d = new MockCanvasRenderingContext2D(this);
  }

  getContext(contextType) {
    if (contextType === '2d') {
      return this._context2d;
    }
    return null;
  }

  getBoundingClientRect() {
    return {
      top: 0,
      left: 0,
      right: this.width,
      bottom: this.height,
      width: this.width,
      height: this.height,
      x: 0,
      y: 0
    };
  }

  addEventListener(event, handler) {
    if (!this._listeners.has(event)) {
      this._listeners.set(event, []);
    }
    this._listeners.get(event).push(handler);
  }

  removeEventListener(event, handler) {
    if (this._listeners.has(event)) {
      const list = this._listeners.get(event).filter(h => h !== handler);
      this._listeners.set(event, list);
    }
  }

  dispatchEvent(eventObj) {
    const eventType = typeof eventObj === 'string' ? eventObj : eventObj.type;
    const handlers = this._listeners.get(eventType) || [];
    for (const h of handlers) {
      h(eventObj);
    }
  }

  toDataURL() {
    return 'data:image/png;base64,MOCK_DATA_URL';
  }
}

/**
 * Factory helper creating a paired mock canvas and context
 * @param {number} [width=640]
 * @param {number} [height=480]
 * @returns {{ canvas: MockHTMLCanvasElement, ctx: MockCanvasRenderingContext2D }}
 */
export function createMockCanvas(width = 640, height = 480) {
  const canvas = new MockHTMLCanvasElement(width, height);
  return {
    canvas,
    ctx: canvas.getContext('2d')
  };
}

/**
 * Factory helper creating a standalone mock CanvasRenderingContext2D
 * @param {number} [width=640]
 * @param {number} [height=480]
 * @returns {MockCanvasRenderingContext2D}
 */
export function createMockCanvasContext2D(width = 640, height = 480) {
  const canvas = new MockHTMLCanvasElement(width, height);
  return canvas.getContext('2d');
}
