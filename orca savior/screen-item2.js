class screenItem2 extends Phaser.Scene {
  constructor() {
    super("screen-item2");
  }

  preload() {
    this.load.image("itemScreen2", "assets/screen-item2.jpg");
  }

  create() {
    console.log("*** screen-item2 scene");

    let cam = this.cameras.main;
    let centerX = cam.centerX;
    let centerY = cam.centerY;

    // Add the item screen background, scaled to fit the game canvas
    this.itemImage = this.add.image(0, 0, "itemScreen2");
    this.itemImage.setOrigin(0, 0);
    this.itemImage.setDisplaySize(cam.width, cam.height);

    // Press space to return
    this.add.text(centerX, centerY + 20, "Press space to return", {
      fontSize: "30px",
      fontFamily: "Courier",
      color: "#FFFFFF",
      stroke: "#000000",
      strokeThickness: 4,
    }).setOrigin(0.5).setDepth(1);

    // Check for spacebar press
    var spaceDown = this.input.keyboard.addKey("SPACE");

    spaceDown.on(
      "down",
      function () {
        console.log("Returning to level2 from item screen2");

        this.scene.start("level2");
      },
      this
    );
  }
}
