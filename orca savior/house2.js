class house2 extends Phaser.Scene {
  constructor() {
    super("house2");
  }

  init(data) {
    // Position to return to in the world scene (set by world.js)
    this.returnData = data || {};
    this.isLeaving = false;
    // If the player spawns inside the exit3 doorway, ignore that doorway
    // until the player has stepped off it.
    this.exitArmed = false;
  }

  preload() {
    this.load.tilemapTiledJSON("house2map", "assets/map-level1-house2-world.tmj");

    if (!this.textures.exists("village32x32")) {
      this.load.image("village32x32", "assets/village32x32.png");
    }
    if (!this.textures.exists("Buildings32x32")) {
      this.load.image("Buildings32x32", "assets/Buildings32x32.png");
    }
    if (!this.textures.exists("City-01")) {
      this.load.image("City-01", "assets/City-01.png");
    }
    if (!this.textures.exists("defimon3")) {
      this.load.image("defimon3", "assets/defimon3.png");
    }

    if (!this.textures.exists("bella")) {
      this.load.spritesheet("bella", "assets/bella.png", {
        frameWidth: 48,
        frameHeight: 64,
      });
    }
  }

  create() {
    console.log("*** house2 scene");

    let map = this.make.tilemap({ key: "house2map" });

    let villageTiles = map.addTilesetImage("village32x32", "village32x32");
    let buildingsTiles = map.addTilesetImage("Buildings32x32", "Buildings32x32");
    let cityTiles = map.addTilesetImage("City-01", "City-01");
    let defimonTiles = map.addTilesetImage("defimon3", "defimon3");

    let tilesArray = [villageTiles, buildingsTiles, cityTiles, defimonTiles];

    this.groundLayer = map.createLayer("groundLayer", tilesArray, 0, 0);
    this.thingsLayer = map.createLayer("thingsLayer", tilesArray, 0, 0);
    this.otherthingsLayer = map.createLayer("otherthingsLayer", tilesArray, 0, 0);

    createPlayerAnimations(this);

    // Ensure background music is playing (persists across scenes)
    if (this.sys.game.bgMusic) {
      if (!this.sys.game.bgMusic.isPlaying) {
        this.sys.game.bgMusic.play();
      }
    }

    this.physics.world.bounds.width = this.groundLayer.width;
    this.physics.world.bounds.height = this.groundLayer.height;

    // Spawn at "enter4" if the map has one, otherwise "enter2",
    // otherwise in the "exit3" doorway
    let enter4Point = findMapObject(map, "enter4");
    let enter2Point = findMapObject(map, "enter2");
    let exit3 = findMapObject(map, "exit3");
    let spawnObject = enter4Point || enter2Point || exit3;

    let spawnX = spawnObject ? spawnObject.x + (spawnObject.width || 0) / 2 : 200;
    let spawnY = spawnObject ? spawnObject.y + (spawnObject.height || 0) / 2 : 200;

    this.player = this.physics.add.sprite(spawnX, spawnY, "bella");

    // Keep the collision body at the character's feet
    this.player.body.setSize(30, 36);
    this.player.body.setOffset(9, 14);

    this.player.setCollideWorldBounds(true);

    this.cursors = this.input.keyboard.createCursorKeys();
    this.cameras.main.startFollow(this.player);

    // Collide with the furniture / wall layers
    this.thingsLayer.setCollisionByExclusion(-1, true);
    this.otherthingsLayer.setCollisionByExclusion(-1, true);

    this.physics.add.collider(this.player, this.thingsLayer);
    this.physics.add.collider(this.player, this.otherthingsLayer);

    // Create the exit area from the "exit3" rectangle in Tiled
    if (exit3) {
      this.exitZone = this.add.zone(
        exit3.x + exit3.width / 2,
        exit3.y + exit3.height / 2,
        exit3.width,
        exit3.height
      );

      this.physics.add.existing(this.exitZone, true);
    }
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

    if (this.exitZone) {
      let touchingExit = this.physics.overlap(this.player, this.exitZone);

      if (!this.exitArmed) {
        // Wait until the player steps off the doorway they spawned in
        if (!touchingExit) {
          this.exitArmed = true;
        }
      } else if (touchingExit) {
        this.exitHouse2();
      }
    }
  }

  // Triggered when the player walks into the "exit3" area
  exitHouse2() {
    if (this.isLeaving) {
      return;
    }

    this.isLeaving = true;
    console.log("Leaving house 2");

    this.scene.start("world", {
      returnX: this.returnData.returnX,
      returnY: this.returnData.returnY,
    });
  }
}
