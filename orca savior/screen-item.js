class screenItem extends Phaser.Scene {
  constructor() {
    super("screen-item");
  }

  preload() {
    this.load.image("itemScreen", "assets/screen-item1.jpg");
  }

  create() {
    console.log("*** screen-item scene");

    let cam = this.cameras.main;
    let centerX = cam.centerX;
    let centerY = cam.centerY;

    // Add the item screen background, scaled to fit the game canvas
    this.itemImage = this.add.image(0, 0, "itemScreen");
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
        console.log("Returning to house1 from item screen");

        this.scene.start("house1", {
          returnX: this.returnX || 345,
          returnY: this.returnY || 281,
        });
      },
      this
    );
  }

  init(data) {
    // Store return position for when we go back to house1
    this.returnX = data ? data.returnX : 345;
    this.returnY = data ? data.returnY : 281;
  }
}
