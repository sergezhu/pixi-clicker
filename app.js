// Pixi Clicker Game

class ClickerGame {
  constructor() {
    this.app = null;
    this.clickCount = 0;
    this.baseScale = 0.2;
    this.maxScale = 5.0;
    this.currentScale = 0.2;
    this.isTapping = false;

    this.increaseScaleDuration = 1.0;
    this.increaseScaleProgress = 0.0;
    this.waitingScaleDuration = 2.0;
    this.dwaitingScaleProgress = 0.0;
    this.decreaseScaleDuration = 1.3;
    this.decreaseScaleProgress = 0.0;

    /** @type {"ready" | "increasing" | "waiting" | "decreasing"} */
    this.animObjectState = "ready";

    this.init();
  }

  async init() {
    this.app = new PIXI.Application({
      resizeTo: window,
      backgroundColor: 0x000000, // Temporary, will be replaced by image
      antialias: true,
      resolution: window.devicePixelRatio || 1,
      autoDensity: true,
    });

    document.body.appendChild(this.app.view);

    // Загружаем ВСЕ ресурсы заранее (асинхронно)
    await this.preloadAssets();

    // После загрузки создаём все объекты
    this.createBackground();
    this.createTreeImages();
    this.createAnimatedImage();
    this.createCTAText();
    this.createCounterText();

    this.setupEventListeners();
    this.app.ticker.add(this.gameLoop.bind(this));
  }

  // Предзагрузка всех ресурсов через PIXI.Assets
  async preloadAssets() {
    const imageUrls = {
      bg: "src/images/bg.jpg",
      tree: "src/images/tree.png",
      pic1: "src/images/pic1.png",
    };

    // Загружаем все текстуры заранее
    await PIXI.Assets.load([imageUrls.bg, imageUrls.tree, imageUrls.pic1]);
    console.log("All assets loaded!");
  }

  // Elastic easing function
  elasticEaseOut(t) {
    const p = 0.3;
    return (
      Math.pow(2, -10 * t) * Math.sin(((t - p / 4) * (2 * Math.PI)) / p) + 1
    );
  }

  elasticEaseOut2(t) {
    const p = 0.6;
    return (
      Math.pow(2, -10 * t) * Math.sin(((t - p / 4) * (2 * Math.PI)) / p) + 1
    );
  }

  createBackground() {
    // Create container for background FIRST (needed by child elements)
    this.root = new PIXI.Container();
    this.app.stage.addChild(this.root);

    // Текстура уже загружена через preloadAssets, поэтому она сразу доступна
    const bgTexture = PIXI.Texture.from("src/images/bg.jpg");
    this.setupBackground(bgTexture);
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

  createTreeImages() {
    // Текстура уже загружена
    const treeTexture = PIXI.Texture.from("src/images/tree.png");
    this.setupTreeSprites(treeTexture);
  }

  setupTreeSprites(treeTexture) {
    console.log(
      "Tree Texture loaded, dimensions:",
      treeTexture.width,
      treeTexture.height,
    );

    // Left tree
    this.leftTreeSprite = new PIXI.Sprite(treeTexture);
    this.leftTreeSprite.anchor.set(0.5, 0.5);
    this.leftTreeSprite.scale.set(0.25);
    this.root.addChild(this.leftTreeSprite);

    // Right tree
    this.rightTreeSprite = new PIXI.Sprite(treeTexture);
    this.rightTreeSprite.anchor.set(0.5, 0.5);
    this.rightTreeSprite.scale.set(0.25);
    this.root.addChild(this.rightTreeSprite);

    this.updateTreePositions();
  }

  updateTreePositions() {
    // Position relative to background container (which is at screen center)
    const treeOffset = 160; // Distance from center

    this.leftTreeSprite.x = -treeOffset;
    this.leftTreeSprite.y = 0;

    this.rightTreeSprite.x = treeOffset;
    this.rightTreeSprite.y = 0;
  }

  createAnimatedImage() {
    // Текстура уже загружена
    const texture = PIXI.Texture.from("src/images/pic1.png");
    this.setupAnimatedImage(texture);
  }

  setupAnimatedImage(texture) {
    this.animatedImageSprite = new PIXI.Sprite(texture);

    this.animatedImageSprite.anchor.set(0.5);
    this.animatedImageSprite.scale.set(0.5);

    this.root.addChild(this.animatedImageSprite);
    this.animatedImageSprite.scale.set(this.baseScale);

    // Position will be set in updatePositions based on background
    this.updateAnimatedImagePosition();

    this.root.addChild(this.animatedImageSprite);
  }

  updateAnimatedImagePosition() {
    // Position relative to background container (which is at screen center)
    this.animatedImageSprite.x = 0;
    this.animatedImageSprite.y = 80;
  }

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
    this.updateCTATextPosition();

    this.app.stage.addChild(this.ctaText);
    //this.root.addChild(this.ctaText);
  }

  updateCTATextPosition() {
    // Anchor to top with 10% margin from top edge
    const margin = this.app.screen.height * 0.1;
    //this.ctaText.x = 0;
    //this.ctaText.y = -this.app.screen.height * 0.5 + margin;
    this.ctaText.x = this.app.screen.width * 0.5;
    this.ctaText.y = margin;
  }

  createCounterText() {
    this.counterText = new PIXI.Text("Кликов: 0", {
      fontFamily: "Arial, sans-serif",
      fontSize: 36,
      fill: 0xeeff00,
      align: "center",
      stroke: 0x000000,
      strokeThickness: 4,
    });

    this.counterText.anchor.set(0.5);
    this.updateCounterTextPosition();

    this.app.stage.addChild(this.counterText);
    //this.root.addChild(this.counterText);

    // Target scale for animation
    this.counterTargetScale = 1.0;
    this.counterCurrentScale = 1.0;
  }

  updateCounterTextPosition() {
    // Anchor to bottom with 10% margin from bottom edge
    const margin = this.app.screen.height * 0.1;
    //this.counterText.x = 0;
    //this.counterText.y = this.app.screen.height * 0.5 - margin;
    this.counterText.x = this.app.screen.width * 0.5;
    this.counterText.y = this.app.screen.height - margin;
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

    this.animObjectState = "increasing";

    // Increase target scale by percentage (10% increase from base)
    const scaleIncreasePercent = 0.15;
    this.startScale = this.currentScale;
    this.endScale = this.currentScale * (1 + scaleIncreasePercent);
    this.increaseScaleProgress = 0.0;
    this.isIncreasingScale = true;

    // Clamp to max scale
    if (this.endScale > this.maxScale) {
      this.endScale = this.maxScale;
    }

    // Update counter with animation
    this.counterText.text = `Кликов: ${this.clickCount}`;
    this.counterTargetScale = 1.3;
  }

  onTapEnd() {
    this.isTapping = false;

    /* this.startScale = this.currentScale;
    this.endScale = this.baseScale;
    this.decreaseScaleProgress = 0.0;
    this.animObjectState = "decreasing"; */
  }

  onResize() {
    // Update hit area
    this.app.stage.hitArea = this.app.screen;

    // Scale background to cover
    this.scaleBackgroundToCover();

    // Reposition elements based on background bounds
    this.updateAnimatedImagePosition();
    this.updateTreePositions();
    this.updateCTATextPosition();
    this.updateCounterTextPosition();
  }

  gameLoop(time) {
    const delta = time / 60;
    //console.log("delta:" + delta);

    if (this.animObjectState === "ready") return;

    if (this.animObjectState === "increasing") {
      this.increaseScaleProgress += delta;
      const normalizedProgress =
        this.increaseScaleProgress / this.increaseScaleDuration;

      if (normalizedProgress < 1.0) {
        const easedProgress = this.elasticEaseOut(normalizedProgress);
        const animImageScale =
          this.startScale + easedProgress * (this.endScale - this.startScale);

        this.currentScale = animImageScale;
      } else {
        this.animObjectState = "waiting";
        this.currentScale = this.endScale;
        this.waitingScaleProgress = 0.0;
      }

      /* console.log(
        "from:" +
          this.startScale +
          " to: " +
          this.endScale +
          " increasing:" +
          normalizedProgress +
          " current_scale:" +
          this.currentScale,
      ); */

      this.animatedImageSprite.scale.set(this.currentScale);
    }

    if (this.animObjectState === "waiting") {
      this.waitingScaleProgress += delta;
      const normalizedProgress =
        this.waitingScaleProgress / this.waitingScaleDuration;

      if (normalizedProgress < 1.0) {
        // do nothing
      } else {
        this.startScale = this.currentScale;
        this.endScale = this.baseScale;
        this.decreaseScaleProgress = 0.0;
        this.animObjectState = "decreasing";
      }
    }

    if (this.animObjectState === "decreasing") {
      this.decreaseScaleProgress += delta;
      const normalizedProgress =
        this.decreaseScaleProgress / this.decreaseScaleDuration;

      //console.log("decreasing:" + normalizedProgress);

      if (normalizedProgress < 1.0) {
        const easedProgress = this.elasticEaseOut2(normalizedProgress);
        const animImageScale =
          this.startScale + easedProgress * (this.endScale - this.startScale);

        this.currentScale = animImageScale;
      } else {
        this.animObjectState = "ready";
        this.currentScale = this.endScale;
      }

      this.animatedImageSprite.scale.set(this.currentScale);
    }

    // Add slight rotation for visual effect
    // this.clickableImage.rotation += 0.01 * delta;

    // Counter text animation
    this.counterCurrentScale +=
      (this.counterTargetScale - this.counterCurrentScale) * 0.2 * time;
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
