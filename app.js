// Pixi Clicker Game
// Using PixiJS v7 for rendering

class ClickerGame {
  constructor() {
    this.app = null;
    this.clickCount = 0;
    this.baseScale = 1.0;
    this.maxScale = 2.5;
    this.currentScale = 1.0;
    this.isTapping = false;
    this.backgroundColors = [
      0x1a1a2e, // Dark blue
      0x16213e, // Navy
      0x0f3460, // Deep blue
      0x1a1a2e, // Dark blue
      0x2d132c, // Dark purple
      0x1f1f1f, // Dark gray
    ];
    this.currentBgIndex = 0;

    this.init();
  }

  init() {
    this.app = new PIXI.Application({
      resizeTo: window,
      backgroundColor: this.backgroundColors[0],
      antialias: true,
      resolution: window.devicePixelRatio || 1,
      autoDensity: true,
    });

    document.body.appendChild(this.app.view);

    this.createBackground();
    this.createClickableImage();
    this.createCTAText();
    this.createCounterText();

    this.setupEventListeners();
    this.app.ticker.add(this.gameLoop.bind(this));
  }

  createBackground() {
    this.background = new PIXI.Graphics();
    this.updateBackground();
    this.app.stage.addChild(this.background);
  }

  updateBackground() {
    const width = this.app.screen.width;
    const height = this.app.screen.height;

    this.background.clear();
    this.background.beginFill(this.backgroundColors[this.currentBgIndex]);
    this.background.drawRect(0, 0, width, height);
    this.background.endFill();
  }

  createClickableImage() {
    // Create a simple graphics object as the clickable image (a star shape)
    this.clickableImage = new PIXI.Container();

    // Create a star shape using polygon points
    const star = new PIXI.Graphics();
    const color = 0xffd700;
    const centerColor = 0xffa500;

    // Draw star using polygon points
    const starPoints = this.createStarPoints(0, 0, 5, 80, 40);
    star.beginFill(color);
    star.drawPolygon(starPoints);
    star.endFill();

    // Inner circle
    star.beginFill(centerColor);
    star.drawCircle(0, 0, 25);
    star.endFill();

    this.clickableImage.addChild(star);

    // Add glow effect
    const glow = new PIXI.Graphics();
    const glowPoints = this.createStarPoints(0, 0, 5, 100, 50);
    glow.beginFill(0xffffff, 0.3);
    glow.drawPolygon(glowPoints);
    glow.endFill();
    this.clickableImage.addChildAt(glow, 0);

    // Position in center
    this.clickableImage.x = this.app.screen.width / 2;
    this.clickableImage.y = this.app.screen.height / 2;

    this.app.stage.addChild(this.clickableImage);
  }

  createStarPoints(cx, cy, points, outerRadius, innerRadius) {
    const step = Math.PI / points;
    const results = [];

    for (let i = 0; i < 2 * points; i++) {
      const radius = i % 2 === 0 ? outerRadius : innerRadius;
      const angle = i * step - Math.PI / 2;
      results.push(cx + Math.cos(angle) * radius);
      results.push(cy + Math.sin(angle) * radius);
    }

    return results;
  }

  createCTAText() {
    this.ctaText = new PIXI.Text("Тапай по экрану! Вырасти звезду!", {
      fontFamily: "Arial, sans-serif",
      fontSize: 24,
      fill: 0xffffff,
      align: "center",
      stroke: 0x000000,
      strokeThickness: 3,
    });

    this.ctaText.anchor.set(0.5);
    this.ctaText.x = this.app.screen.width / 2;
    this.ctaText.y = this.app.screen.height * 0.15;

    this.app.stage.addChild(this.ctaText);
  }

  createCounterText() {
    this.counterText = new PIXI.Text("Кликов: 0", {
      fontFamily: "Arial, sans-serif",
      fontSize: 36,
      fill: 0x00ff00,
      align: "center",
      stroke: 0x000000,
      strokeThickness: 4,
    });

    this.counterText.anchor.set(0.5);
    this.counterText.x = this.app.screen.width / 2;
    this.counterText.y = this.app.screen.height * 0.85;

    this.app.stage.addChild(this.counterText);

    // Target scale for animation
    this.counterTargetScale = 1.0;
    this.counterCurrentScale = 1.0;
  }

  setupEventListeners() {
    // Pointer events for both mouse and touch
    this.app.stage.eventMode = "static";
    this.app.stage.hitArea = this.app.screen;

    this.app.stage.on("pointerdown", this.onTapStart.bind(this));
    this.app.stage.on("pointerup", this.onTapEnd.bind(this));
    this.app.stage.on("pointerupoutside", this.onTapEnd.bind(this));
    this.app.stage.on("pointercancel", this.onTapEnd.bind(this));

    // Window resize
    window.addEventListener("resize", this.onResize.bind(this));
  }

  onTapStart(event) {
    this.isTapping = true;
    this.clickCount++;

    // Update counter with animation
    this.counterText.text = `Кликов: ${this.clickCount}`;
    this.counterTargetScale = 1.3;

    // Change background every 10 clicks
    if (this.clickCount % 10 === 0) {
      this.currentBgIndex =
        (this.currentBgIndex + 1) % this.backgroundColors.length;
      this.updateBackground();
    }
  }

  onTapEnd() {
    this.isTapping = false;
  }

  onResize() {
    // Update hit area
    this.app.stage.hitArea = this.app.screen;

    // Reposition elements
    this.clickableImage.x = this.app.screen.width / 2;
    this.clickableImage.y = this.app.screen.height / 2;

    this.ctaText.x = this.app.screen.width / 2;
    this.ctaText.y = this.app.screen.height * 0.15;

    this.counterText.x = this.app.screen.width / 2;
    this.counterText.y = this.app.screen.height * 0.85;

    // Update background
    this.updateBackground();
  }

  gameLoop(delta) {
    // Handle scale animation for clickable image
    if (this.isTapping) {
      // Increase scale
      this.currentScale += (this.maxScale - this.currentScale) * 0.15 * delta;
    } else {
      // Decrease scale back to base
      this.currentScale += (this.baseScale - this.currentScale) * 0.1 * delta;
    }

    this.clickableImage.scale.set(this.currentScale);

    // Add slight rotation for visual effect
    this.clickableImage.rotation += 0.01 * delta;

    // Counter text animation
    this.counterCurrentScale +=
      (this.counterTargetScale - this.counterCurrentScale) * 0.2 * delta;
    this.counterText.scale.set(this.counterCurrentScale);

    // Reset target scale
    if (Math.abs(this.counterCurrentScale - this.counterTargetScale) < 0.01) {
      this.counterTargetScale = 1.0;
    }
  }
}

// Start the game when DOM is ready
document.addEventListener("DOMContentLoaded", () => {
  new ClickerGame();
});
