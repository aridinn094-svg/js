class outro extends Phaser.Scene {
  constructor() {
    super("outro");
  }

  preload() {
    this.load.image("outroScreen", "assets/outro-screen.jpg");
  }

  create() {
    console.log("*** outro scene");

    let cam = this.cameras.main;
    let centerX = cam.centerX;
    let centerY = cam.centerY;

    // Add the outro screen background, scaled to fit the game canvas
    this.outroImage = this.add.image(0, 0, "outroScreen");
    this.outroImage.setOrigin(0, 0);
    this.outroImage.setDisplaySize(cam.width, cam.height);
  }
}
