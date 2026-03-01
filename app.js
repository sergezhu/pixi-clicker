// Pixi Clicker Game

class ClickerGame {
  constructor() {
    this.app = null;
    this.clickCount = 0;
    this.baseScale = 1.0;
    this.maxScale = 5.0;
    this.currentScale = 1.0;
    this.isTapping = false;

    this.init();
  }

  init() {
    this.app = new PIXI.Application({
      resizeTo: window,
      backgroundColor: 0x000000, // Temporary, will be replaced by image
      antialias: true,
      resolution: window.devicePixelRatio || 1,
      autoDensity: true,
    });

    document.body.appendChild(this.app.view);

    this.createBackground();

    this.createTreeImages();
    this.updateTreePositions();

    this.createClickableImage();
    this.updateClickableImagePosition();

    this.createCTAText();
    this.createCounterText();

    this.setupEventListeners();
    this.app.ticker.add(this.gameLoop.bind(this));
  }

  // Elastic easing function
  elasticEaseOut(t) {
    const p = 0.3;
    return (
      Math.pow(2, -10 * t) * Math.sin(((t - p / 4) * (2 * Math.PI)) / p) + 1
    );
  }

  createBackground() {
    // Create container for background FIRST (needed by child elements)
    this.root = new PIXI.Container();
    this.app.stage.addChild(this.root);

    // Create sprite from background image
    const bgTexture = PIXI.Texture.from("src/images/bg.jpg");

    // Check if texture is already loaded
    if (bgTexture.valid) {
      this.setupBackground(bgTexture);
    } else {
      // Wait for texture to load
      bgTexture.once("update", () => {
        this.setupBackground(bgTexture);
      });
    }
  }

  setupBackground(bgTexture) {
    console.log(
      "Texture loaded, dimensions:",
      bgTexture.width,
      bgTexture.height,
    );

    this.backgroundSprite = new PIXI.Sprite(bgTexture);

    // Set anchor to center for proper centering
    this.backgroundSprite.anchor.set(0.5);
    this.backgroundSprite.y = 0;

    this.root.addChild(this.backgroundSprite);

    // Scale to cover the screen while maintaining aspect ratio
    this.scaleBackgroundToCover();
  }

  scaleBackgroundToCover() {
    const screenWidth = this.app.screen.width;
    const screenHeight = this.app.screen.height;

    const bgWidth = this.backgroundSprite.width;
    const bgHeight = this.backgroundSprite.height;

    const heightScale = screenHeight / bgHeight;
    const widthScale = screenWidth / bgWidth;

    //const screenRatio = screenWidth / screenHeight;
    //const bgRatio = bgWidth / bgHeight;

    let scale;
    scale = Math.max(heightScale, widthScale);

    console.log(
      " screenWidth:" + screenWidth,
      " screenHeight:" + screenHeight,
      " bgWidth:" + bgWidth,
      " bgHeight:" + bgHeight,
      " scale:" + scale,
    );

    // Scale the container
    this.root.scale.set(scale);

    // Position container at screen center
    this.root.x = screenWidth / 2;
    this.root.y = screenHeight / 2;
  }

  /* getBackgroundBounds() {
    const scale = this.root.scale.x;
    const bgWidth = this.root.width * scale;
    const bgHeight = this.root.height * scale;

    return {
      x: this.root.x - bgWidth / 2,
      y: this.root.y - bgHeight / 2,
      width: bgWidth,
      height: bgHeight,
      centerX: this.root.x,
      centerY: this.root.y,
    };
  } */

  createTreeImages() {
    // Left tree
    const leftTreeTexture = PIXI.Texture.from("src/images/tree.png");
    this.leftTreeSprite = new PIXI.Sprite(leftTreeTexture);
    this.leftTreeSprite.anchor.set(0.5, 0.5);
    this.leftTreeSprite.scale.set(0.04);
    this.root.addChild(this.leftTreeSprite);

    // Right tree
    const rightTreeTexture = PIXI.Texture.from("src/images/tree.png");
    this.rightTreeSprite = new PIXI.Sprite(rightTreeTexture);
    this.rightTreeSprite.anchor.set(0.5, 0.5);
    this.rightTreeSprite.scale.set(0.04);
    this.root.addChild(this.rightTreeSprite);
  }

  updateTreePositions() {
    // Position relative to background container (which is at screen center)
    const treeOffset = 0; // Distance from center

    this.leftTreeSprite.x = -treeOffset;
    this.leftTreeSprite.y = 0;

    this.rightTreeSprite.x = treeOffset;
    this.rightTreeSprite.y = 0;
  }

  createClickableImage() {
    // Container for the image
    this.clickableImage = new PIXI.Container();

    // Create sprite from the image
    const texture = PIXI.Texture.from("src/images/pic1.png");
    this.imageSprite = new PIXI.Sprite(texture);

    this.imageSprite.anchor.set(0.5);
    this.imageSprite.scale.set(0.5);

    this.clickableImage.addChild(this.imageSprite);
    this.clickableImage.scale.set(1.0);

    // Position will be set in updatePositions based on background
    this.updateClickableImagePosition();

    this.root.addChild(this.clickableImage);
  }

  updateClickableImagePosition() {
    // Position relative to background container (which is at screen center)
    this.clickableImage.x = 0;
    this.clickableImage.y = 0;
  }

  /* createStarPoints(cx, cy, points, outerRadius, innerRadius) {
    const step = Math.PI / points;
    const results = [];

    for (let i = 0; i < 2 * points; i++) {
      const radius = i % 2 === 0 ? outerRadius : innerRadius;
      const angle = i * step - Math.PI / 2;
      results.push(cx + Math.cos(angle) * radius);
      results.push(cy + Math.sin(angle) * radius);
    }

    return results;
  } */

  createCTAText() {
    this.ctaText = new PIXI.Text("Тапай по экрану! Вырасти тыкву!", {
      fontFamily: "Arial, sans-serif",
      fontSize: 24,
      fill: 0xffffff,
      align: "center",
      stroke: 0x000000,
      strokeThickness: 3,
    });

    this.ctaText.anchor.set(0.5);
    // Position relative to background container (screen center)
    this.ctaText.x = 0;
    this.ctaText.y = -this.app.screen.height * 0.35;

    this.root.addChild(this.ctaText);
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
    // Position relative to background container (screen center)
    this.counterText.x = 0;
    this.counterText.y = this.app.screen.height * 0.35;

    this.root.addChild(this.counterText);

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

    window.addEventListener("resize", this.onResize.bind(this));
    window.addEventListener("orientationchange", this.onResize.bind(this));

    if (window.matchMedia) {
      const mediaQuery = window.matchMedia("(orientation: portrait)");
      mediaQuery.addEventListener("change", () => {
        // Delay to allow the viewport to settle
        setTimeout(() => this.onResize(), 100);
      });
    }
  }

  onTapStart(event) {
    this.isTapping = true;
    this.clickCount++;

    // Cancel any pending shrink timer
    if (this.shrinkTimerId) {
      clearTimeout(this.shrinkTimerId);
      this.shrinkTimerId = null;
    }

    // Increase target scale by percentage (10% increase from base)
    const scaleIncreasePercent = 0.15;
    this.targetScale = this.currentScale * (1 + scaleIncreasePercent);

    // Clamp to max scale
    if (this.targetScale > this.maxScale) {
      this.targetScale = this.maxScale;
    }

    // Update counter with animation
    this.counterText.text = `Кликов: ${this.clickCount}`;
    this.counterTargetScale = 1.3;
  }

  onTapEnd() {
    this.isTapping = false;

    // Start shrink timer - wait 2 seconds before shrinking
    if (!this.shrinkTimerId) {
      this.shrinkTimerId = setTimeout(() => {
        this.shrinkTimerId = null;
        // Shrink animation will be handled in gameLoop
      }, 2000);
    }
  }

  onResize() {
    // Update hit area
    this.app.stage.hitArea = this.app.screen;

    // Scale background to cover
    this.scaleBackgroundToCover();

    // Reposition elements based on background bounds
    this.updateClickableImagePosition();
    this.updateTreePositions();

    // Update text positions relative to new screen size
    this.ctaText.y = -this.app.screen.height * 0.35;
    this.counterText.y = this.app.screen.height * 0.35;
  }

  gameLoop(delta) {
    // Handle scale animation for clickable image container with elastic easing
    const isShrinking =
      !this.isTapping &&
      this.shrinkTimerId === null &&
      this.currentScale > this.baseScale;

    if (this.isTapping) {
      // Calculate progress towards target (0 to 1)
      const progress = Math.min(
        (this.currentScale - this.baseScale) /
          (this.targetScale - this.baseScale),
        1,
      );

      // Apply elastic easing
      const easedProgress = this.elasticEaseOut(progress);

      // Interpolate with elastic easing
      const scaleSpeed = 0.15;
      this.currentScale +=
        (this.targetScale - this.currentScale) * scaleSpeed * delta;

      // Add elastic overshoot effect
      if (progress < 1) {
        const overshoot =
          Math.sin(progress * Math.PI * 2) * 0.05 * (1 - progress);
        this.currentScale += overshoot;
      }
    } else if (isShrinking) {
      // Smooth decrease animation back to base
      const shrinkSpeed = 0.1;
      this.currentScale +=
        (this.baseScale - this.currentScale) * shrinkSpeed * delta;

      // Clamp to base scale when close enough
      if (Math.abs(this.currentScale - this.baseScale) < 0.01) {
        this.currentScale = this.baseScale;
      }
    } else if (!this.isTapping && this.currentScale > this.baseScale) {
      // Waiting for shrink timer - keep current scale
    } else {
      // Reset to base scale when not tapping and timer not running
      this.currentScale = this.baseScale;
      this.targetScale = this.baseScale;
    }

    this.clickableImage.scale.set(this.currentScale);

    // Add slight rotation for visual effect
    // this.clickableImage.rotation += 0.01 * delta;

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

document.addEventListener("DOMContentLoaded", () => {
  new ClickerGame();
});
