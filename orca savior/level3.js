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

    if (!this.textures.exists("truck")) {
      this.load.image("truck", "assets/truck.png");
    }
    if (!this.textures.exists("truck-player")) {
      this.load.image("truck-player", "assets/truck-player.png");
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

    // Create the truck sprite at the "truck" object position
    let truckObject = map.findObject("Object Layer 1", function (obj) {
      return obj.name === "truck";
    });

    if (truckObject) {
      this.truckSprite = this.add.sprite(
        truckObject.x + truckObject.width / 2,
        truckObject.y + truckObject.height / 2,
        "truck"
      );
      this.truckSprite.setOrigin(0.5, 0.5);
      this.truckSprite.setDisplaySize(truckObject.width, truckObject.height);

      // Create a trigger zone matching the truck box
      this.truckZone = this.add.zone(
        truckObject.x + truckObject.width / 2,
        truckObject.y + truckObject.height / 2,
        truckObject.width,
        truckObject.height
      );
      this.physics.add.existing(this.truckZone, true);

      // When player touches the truck zone: truck disappears, player becomes truck-player
      this.physics.add.overlap(this.player, this.truckZone, this.enterTruck, null, this);
    }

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
    // If player is truck-player, skip animation playback (it's a static image)
    if (this.player.texture.key === "truck-player") {
      if (this.cursors.left.isDown) {
        this.player.body.setVelocityX(-200);
      } else if (this.cursors.right.isDown) {
        this.player.body.setVelocityX(200);
      } else if (this.cursors.up.isDown) {
        this.player.body.setVelocityY(-200);
      } else if (this.cursors.down.isDown) {
        this.player.body.setVelocityY(200);
      } else {
        this.player.body.setVelocity(0, 0);
      }
      return;
    }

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

  // Triggered when the player touches the truck zone
  enterTruck() {
    console.log("Player entered the truck");

    // Make the truck sprite disappear
    if (this.truckSprite) {
      this.truckSprite.setVisible(false);
      this.truckSprite.disableBody(true, true);
    }

    // Remove the trigger zone
    if (this.truckZone) {
      this.truckZone.disableBody(true, true);
    }

    // Change the player sprite to truck-player
    this.player.setTexture("truck-player");

    // Scale down the truck-player image to fit the character size
    this.player.setDisplaySize(48, 64);

    // Adjust the hitbox for the new sprite
    this.player.body.setSize(30, 36);
    this.player.body.setOffset(9, 14);
  }
}
