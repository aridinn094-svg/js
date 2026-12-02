class house1 extends Phaser.Scene {
  constructor() {
    super("house1");
  }

  init(data) {
    // Position to return to in the world scene (set by world.js)
    this.returnData = data || {};
    this.isLeaving = false;
  }

  preload() {
    this.load.tilemapTiledJSON("house1map", "assets/map-level1-house1-world.tmj");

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

    if (!this.textures.exists("fishbag")) {
      this.load.image("fishbag", "assets/fishbag.png");
    }
  }

  create() {
    console.log("*** house1 scene");

    let map = this.make.tilemap({ key: "house1map" });

    let villageTiles = map.addTilesetImage("village32x32", "village32x32");
    let buildingsTiles = map.addTilesetImage("Buildings32x32", "Buildings32x32");
    let cityTiles = map.addTilesetImage("City-01", "City-01");
    let defimonTiles = map.addTilesetImage("defimon3", "defimon3");

    let tilesArray = [villageTiles, buildingsTiles, cityTiles, defimonTiles];

    // Create layers in the same order as the Tiled map
    this.groundLayer = map.createLayer("groundLayer", tilesArray, 0, 0);
    this.thingsLayer = map.createLayer("thingsLayer", tilesArray, 0, 0);
    this.morethingsLayer = map.createLayer("morethingsLayer", tilesArray, 0, 0);
    this.computersLayer = map.createLayer("computersLayer", tilesArray, 0, 0);
    // There are two layers named "morethingsLayer", so use the index for the second one
    this.morethingsLayer2 = map.createLayer(4, tilesArray, 0, 0);
    this.goobLayer = map.createLayer("goobLayer", tilesArray, 0, 0);

    createPlayerAnimations(this);

    // Initialize inventory on the game instance (persists across scenes)
    if (!this.sys.game.inventory) {
      this.sys.game.inventory = {};
    }

    // Ensure background music is playing (persists across scenes)
    if (this.sys.game.bgMusic) {
      if (!this.sys.game.bgMusic.isPlaying) {
        this.sys.game.bgMusic.play();
      }
    }

    this.physics.world.bounds.width = this.groundLayer.width;
    this.physics.world.bounds.height = this.groundLayer.height;

    // Spawn at the "enter2" object from the Tiled object layer,
    // or at the saved return position when coming back from screen-item
    let enter2Point = findMapObject(map, "enter2");

    let spawnX, spawnY;
    if (this.returnData.returnX !== undefined && this.returnData.returnY !== undefined) {
      // Coming back from item screen - spawn at the saved position
      spawnX = this.returnData.returnX;
      spawnY = this.returnData.returnY;
    } else {
      // Normal spawn at enter2
      spawnX = enter2Point ? enter2Point.x + (enter2Point.width || 0) / 2 : 641;
      spawnY = enter2Point ? enter2Point.y + (enter2Point.height || 0) / 2 : 1103;
    }

    this.player = this.physics.add.sprite(spawnX, spawnY, "bella");

    // Keep the collision body at the character's feet
    this.player.body.setSize(30, 36);
    this.player.body.setOffset(9, 14);

    this.player.setCollideWorldBounds(true);

    this.cursors = this.input.keyboard.createCursorKeys();
    this.cameras.main.startFollow(this.player);

    // Collide with the furniture / wall layers
    this.thingsLayer.setCollisionByExclusion(-1, true);
    this.morethingsLayer.setCollisionByExclusion(-1, true);
    this.computersLayer.setCollisionByExclusion(-1, true);
    this.morethingsLayer2.setCollisionByExclusion(-1, true);

    this.physics.add.collider(this.player, this.thingsLayer);
    this.physics.add.collider(this.player, this.morethingsLayer);
    this.physics.add.collider(this.player, this.computersLayer);
    this.physics.add.collider(this.player, this.morethingsLayer2);

    // Create the exit area from the "exit2" rectangle in Tiled
    let exit2 = findMapObject(map, "exit2");

    if (exit2) {
      this.exitZone = this.add.zone(
        exit2.x + exit2.width / 2,
        exit2.y + exit2.height / 2,
        exit2.width,
        exit2.height
      );

      this.physics.add.existing(this.exitZone, true);
      this.physics.add.overlap(this.player, this.exitZone, this.exitHouse1, null, this);
    }

    // Create the fishbag sprite at the "fish" point in the Tiled object layer
    let fishPoint = findMapObject(map, "fish");

    if (fishPoint && !this.sys.game.inventory.fishbag) {
      this.fishbagSprite = this.add.sprite(
        fishPoint.x + (fishPoint.width || 0) / 2,
        fishPoint.y + (fishPoint.height || 0) / 2,
        "fishbag"
      );
      this.fishbagSprite.setOrigin(0.5, 0.5);
      this.fishbagSprite.setDisplaySize(48, 48);

      // Add physics body so player can touch it
      this.physics.add.existing(this.fishbagSprite, true);

      // When player touches the fishbag: add to inventory and remove sprite
      this.physics.add.overlap(
        this.player,
        this.fishbagSprite,
        this.collectFishbag,
        null,
        this
      );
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
  }

  // Triggered when the player walks into the "exit1" area
  exitHouse1() {
    if (this.isLeaving) {
      return;
    }

    this.isLeaving = true;
    console.log("Leaving house 1");

    this.scene.start("world", {
      returnX: this.returnData.returnX,
      returnY: this.returnData.returnY,
    });
  }

  // Triggered when the player touches the fishbag
  collectFishbag() {
    console.log("Collected fishbag");

    // Play pickup sound effect
    if (this.sys.game.pickUpSound) {
      this.sys.game.pickUpSound.play();
    }

    // Add to inventory (persists across scenes - prevents respawn on return)
    this.sys.game.inventory.fishbag = true;

    // Remove the fishbag sprite from the map
    if (this.fishbagSprite) {
      this.fishbagSprite.disableBody(true, true);
    }

    // Get the fish position to return to after viewing the item screen
    let fishPoint = findMapObject(map, "fish");
    let returnX = fishPoint ? fishPoint.x + (fishPoint.width || 0) / 2 : this.player.x;
    let returnY = fishPoint ? fishPoint.y + (fishPoint.height || 0) / 2 : this.player.y;

    // Transition to the item screen with return position
    this.scene.start("screen-item", {
      returnX: returnX,
      returnY: returnY,
    });
  }
}
