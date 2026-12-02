class preload extends Phaser.Scene {
  constructor() {
    super("preload");

    // Put global variable here
  }

  preload() {
    // Load all intro screen images
    this.load.image("introScreen1", "assets/intro-screen-1-2.png");
    this.load.image("introScreen2", "assets/intro-screen-2.png");
    this.load.image("introScreen3", "assets/intro-screen-3.png");
    this.load.image("introScreen4", "assets/intro-screen-4.png");

    // Load background music
    this.load.audio("bgMusic", "assets/bgMusic.mp3");

    // Load pickup sound effect
    this.load.audio("pickUp", "assets/pickUp.wav");
  }

  create() {
    console.log("*** preload scene");

    // Get camera dimensions
    let cam = this.cameras.main;
    let centerX = cam.centerX;
    let centerY = cam.centerY;

    // List of intro screen keys in order
    this.introScreens = ["introScreen1", "introScreen2", "introScreen3", "introScreen4"];
    this.currentIntroIndex = 0;

    // Add the intro screen background, scaled to fit the game canvas
    this.introImage = this.add.image(0, 0, this.introScreens[this.currentIntroIndex]);
    this.introImage.setOrigin(0, 0);
    this.introImage.setDisplaySize(cam.width, cam.height);

    // Check for spacebar press
    var spaceDown = this.input.keyboard.addKey("SPACE");

    spaceDown.on(
      "down",
      function () {
        // Start background music on first user gesture (required by browsers)
        if (!this.sys.game.bgMusic) {
          this.sys.game.bgMusic = this.sound.add("bgMusic", {
            loop: true,
            volume: 0.5,
          });
          this.sys.game.bgMusic.play();
        } else if (!this.sys.game.bgMusic.isPlaying) {
          this.sys.game.bgMusic.play();
        }

        // Initialize pickup sound globally
        if (!this.sys.game.pickUpSound) {
          this.sys.game.pickUpSound = this.sound.add("pickUp", {
            volume: 0.7,
          });
        }

        if (this.currentIntroIndex < this.introScreens.length - 1) {
          // Advance to the next intro screen
          this.currentIntroIndex++;
          this.introImage.setTexture(this.introScreens[this.currentIntroIndex]);
        } else {
          // Last screen reached — start the game
          console.log("Starting game");

          this.scene.start(
            "world",
            // Optional parameters
            {}
          );
        }
      },
      this
    );
  }
}
