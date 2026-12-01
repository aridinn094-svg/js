class level2 extends Phaser.Scene {
  constructor() {
    super("level2");
  }

  init(data) {
    this.returnData = data || {};
  }

  preload() {
    this.load.tilemapTiledJSON("level2map", "assets/map-level2-world.tmj");

    if (!this.textures.exists("village32x32")) {
      this.load.image("village32x32", "assets/village32x32.png");
    }
    if (!this.textures.exists("Buildings32x32")) {
      this.load.image("Buildings32x32", "assets/Buildings32x32.png");
    }
    if (!this.textures.exists("City-01")) {
      this.load.image("City-01", "assets/City-01.png");
    }

    if (!this.textures.exists("bella")) {
      this.load.spritesheet("bella", "assets/bella.png", {
        frameWidth: 48,
        frameHeight: 64,
      });
    }
  }

  create() {
    console.log("*** level2 scene");

    let map = this.make.tilemap({ key: "level2map" });

    let villageTiles = map.addTilesetImage("village32x32", "village32x32");
    let buildingsTiles = map.addTilesetImage("Buildings32x32", "Buildings32x32");
    let cityTiles = map.addTilesetImage("City-01", "City-01");

    let tilesArray = [villageTiles, buildingsTiles, cityTiles];

    // Create layers matching map-level2-world.tmj
    this.groundLayer = map.createLayer("groundLayer", tilesArray, 0, 0);
    this.othertreesLayer = map.createLayer("othertreesLayer", tilesArray, 0, 0);
    this.treeLayer = map.createLayer("treeLayer", tilesArray, 0, 0);
    this.buildingLayer = map.createLayer("buildingLayer", tilesArray, 0, 0);
    this.thingsLayer = map.createLayer("thingsLayer", tilesArray, 0, 0);
    this.miscsLayer = map.createLayer("miscsLayer", tilesArray, 0, 0);

    createPlayerAnimations(this);

    // Ensure background music is playing (persists across scenes)
    if (this.sys.game.bgMusic) {
      if (!this.sys.game.bgMusic.isPlaying) {
        this.sys.game.bgMusic.play();
      }
    }

    this.physics.world.bounds.width = this.groundLayer.width;
    this.physics.world.bounds.height = this.groundLayer.height;

    // Spawn at the "start" point from the Tiled object layer
    let startPoint = map.findObject("Object Layer 1", function (obj) {
      return obj.name === "start";
    });

    let spawnX = startPoint ? startPoint.x : 334;
    let spawnY = startPoint ? startPoint.y : 1224;

    this.player = this.physics.add.sprite(spawnX, spawnY, "bella");

    // Keep the collision body at the character's feet
    this.player.body.setSize(30, 36);
    this.player.body.setOffset(9, 14);

    this.player.setCollideWorldBounds(true);

    this.cursors = this.input.keyboard.createCursorKeys();
    this.cameras.main.startFollow(this.player);

    // Collide with solid layers
    this.buildingLayer.setCollisionByExclusion(-1, true);
    this.thingsLayer.setCollisionByExclusion(-1, true);
    this.miscsLayer.setCollisionByExclusion(-1, true);

    this.physics.add.collider(this.player, this.buildingLayer);
    this.physics.add.collider(this.player, this.thingsLayer);
    this.physics.add.collider(this.player, this.miscsLayer);

    // Create a trigger area for the "exit4" object - leads to city-map-level3-world
    let exit4 = map.findObject("Object Layer 1", function (obj) {
      return obj.name === "exit4";
    });

    if (exit4) {
      this.exit4Zone = this.add.zone(
        exit4.x + exit4.width / 2,
        exit4.y + exit4.height / 2,
        exit4.width,
        exit4.height
      );

      this.physics.add.existing(this.exit4Zone, true);
      this.physics.add.overlap(this.player, this.exit4Zone, this.enterLevel3, null, this);
    }
  }

  // Triggered when the player walks into the "exit4" area
  enterLevel3() {
    console.log("Entering level 3");

    this.scene.start("level3");
  }

  update() {
    if (this.cursors.left.isDown) {
      this.player.body.setVelocityX(-200);
      this.player.anims.play("left", true);
    } else if (this.cursors.right.isDown) {
      this.player.body.setVelocityX(200);
      this.player.anims.play("right", true);
    } else if (this.cursors.up.isDown) {
      this.player.body.setVelocityY(-200);
      this.player.anims.play("up", true);
    } else if (this.cursors.down.isDown) {
      this.player.body.setVelocityY(200);
      this.player.anims.play("down", true);
    } else {
      this.player.anims.stop();
      this.player.body.setVelocity(0, 0);
    }
  }
}
