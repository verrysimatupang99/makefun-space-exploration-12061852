export class InputController {
  constructor(canvas) {
    this.canvas = canvas;
    this.keys = new Set();
    this.pressed = new Set();
    this.mouse = { x: 640, y: 360, down: false, right: false, clicked: false, rightClicked: false };
    this.lastInput = 'keyboard';

    window.addEventListener('keydown', (event) => {
      const key = this.normalize(event.key);
      if (!this.keys.has(key)) this.pressed.add(key);
      this.keys.add(key);
      this.lastInput = 'keyboard';
      if (['tab', ' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) event.preventDefault();
    });
    window.addEventListener('keyup', (event) => {
      this.keys.delete(this.normalize(event.key));
    });
    canvas.addEventListener('mousemove', (event) => this.setMouse(event));
    canvas.addEventListener('mousedown', (event) => {
      this.setMouse(event);
      if (event.button === 2) {
        this.mouse.right = true;
        this.mouse.rightClicked = true;
      } else {
        this.mouse.down = true;
        this.mouse.clicked = true;
      }
      this.lastInput = 'mouse';
    });
    window.addEventListener('mouseup', (event) => {
      if (event.button === 2) this.mouse.right = false;
      else this.mouse.down = false;
    });
    canvas.addEventListener('contextmenu', (event) => event.preventDefault());
  }

  normalize(key) {
    if (key === ' ') return 'space';
    return key.toLowerCase();
  }

  setMouse(event) {
    const rect = this.canvas.getBoundingClientRect();
    this.mouse.x = (event.clientX - rect.left) * (this.canvas.width / rect.width);
    this.mouse.y = (event.clientY - rect.top) * (this.canvas.height / rect.height);
  }

  down(...keys) {
    return keys.some((key) => this.keys.has(key));
  }

  hit(...keys) {
    return keys.some((key) => this.pressed.has(key));
  }

  endFrame() {
    this.pressed.clear();
    this.mouse.clicked = false;
    this.mouse.rightClicked = false;
  }
}
