class level3 extends Phaser.Scene {
  constructor() {
    super("level3");
  }

  init(data) {
    this.returnData = data || {};
  }

  preload() {
    this.load.tilemapTiledJSON("level3map", "assets/city-map-level3-world.tmj");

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
    console.log("*** level3 scene");

    let map = this.make.tilemap({ key: "level3map" });

    let villageTiles = map.addTilesetImage("village32x32", "village32x32");
    let buildingsTiles = map.addTilesetImage("Buildings32x32", "Buildings32x32");
    let cityTiles = map.addTilesetImage("City-01", "City-01");

    let tilesArray = [villageTiles, buildingsTiles, cityTiles];

    // Create layers matching city-map-level3-world.tmj
    this.groundLayer = map.createLayer("groundLayer", tilesArray, 0, 0);
    this.buildingLayer = map.createLayer("buildingLayer", tilesArray, 0, 0);
    this.otherLayer = map.createLayer("otherLayer", tilesArray, 0, 0);
    this.thingsLayer = map.createLayer("thingsLayer", tilesArray, 0, 0);
    this.flowerLayer = map.createLayer("flowerLayer", tilesArray, 0, 0);

    createPlayerAnimations(this);

    // Ensure background music is playing (persists across scenes)
    if (this.sys.game.bgMusic) {
      if (!this.sys.game.bgMusic.isPlaying) {
        this.sys.game.bgMusic.play();
      }
    }

    this.physics.world.bounds.width = this.groundLayer.width;
    this.physics.world.bounds.height = this.groundLayer.height;

    // Spawn at the "start3" point from the Tiled object layer
    let startPoint = map.findObject("Object Layer 1", function (obj) {
      return obj.name === "start3";
    });

    let spawnX = startPoint ? startPoint.x : 52;
    let spawnY = startPoint ? startPoint.y : 334;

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
    this.otherLayer.setCollisionByExclusion(-1, true);
    this.flowerLayer.setCollisionByExclusion(-1, true);

    this.physics.add.collider(this.player, this.buildingLayer);
    this.physics.add.collider(this.player, this.thingsLayer);
    this.physics.add.collider(this.player, this.otherLayer);
    this.physics.add.collider(this.player, this.flowerLayer);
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
