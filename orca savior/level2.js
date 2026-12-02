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

    // Load char spritesheet for NPCs
    if (!this.textures.exists("char")) {
      this.load.spritesheet("char", "assets/char.png", {
        frameWidth: 48,
        frameHeight: 64,
      });
    }

    if (!this.textures.exists("waterbuket")) {
      this.load.image("waterbuket", "assets/waterbuket.png");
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

    // Initialize inventory on the game instance (persists across scenes)
    if (!this.sys.game.inventory) {
      this.sys.game.inventory = {};
    }

    // Create NPCs using the char spritesheet at spawn points from Tiled map
    this.npcs = [];
    let npcSpawnNames = ["char4", "char5", "char6"];

    npcSpawnNames.forEach((spawnName, index) => {
      let spawnPoint = map.findObject("Object Layer 1", function (obj) {
        return obj.name === spawnName;
      });

      // Skip if spawn point doesn't exist in the map
      if (!spawnPoint) {
        console.log("NPC spawn point '" + spawnName + "' not found in map");
        return;
      }

      let npc = this.add.sprite(spawnPoint.x, spawnPoint.y, "char");
      npc.setOrigin(0.5, 0.5);
      npc.setDisplaySize(48, 64);

      // Only create the idle animation if it doesn't already exist
      let animKey = "npcIdle" + index;
      if (!this.anims.exists(animKey)) {
        this.anims.create({
          key: animKey,
          frames: [
            { key: "char", frame: 0 },
            { key: "char", frame: 1 },
            { key: "char", frame: 2 },
            { key: "char", frame: 3 },
          ],
          frameRate: 5,
          repeat: -1,
        });
      }
      npc.anims.play(animKey);

      // Physics body for movement and collision
      this.physics.add.existing(npc, true);
      npc.body.setSize(30, 36);
      npc.body.setOffset(9, 14);

      // Wander data
      npc.homeX = spawnPoint.x;
      npc.homeY = spawnPoint.y;
      npc.wanderTimer = 0;
      npc.wanderTargetX = spawnPoint.x;
      npc.wanderTargetY = spawnPoint.y;
      npc.wanderSpeed = 50;
      npc.wanderRange = 80;

      this.npcs.push(npc);
    });

    // Shake cooldown timer
    this.shakeCooldown = 0;

    // Create the waterbuket sprite at the "key3" point in the Tiled object layer
    let key3Point = map.findObject("Object Layer 1", function (obj) {
      return obj.name === "key3";
    });

    if (key3Point && !this.sys.game.inventory.waterbuket) {
      this.waterbuketSprite = this.add.sprite(key3Point.x, key3Point.y, "waterbuket");
      this.waterbuketSprite.setOrigin(0.5, 0.5);
      this.waterbuketSprite.setDisplaySize(48, 48);

      // Add physics body so player can touch it
      this.physics.add.existing(this.waterbuketSprite, true);

      // When player touches the waterbuket: add to inventory and remove sprite
      this.physics.add.overlap(
        this.player,
        this.waterbuketSprite,
        this.collectWaterbuket,
        null,
        this
      );
    }

    // Create the waterbuket sprite at the "buket" point in the Tiled object layer
    let buketPoint = map.findObject("Object Layer 1", function (obj) {
      return obj.name === "buket";
    });

    if (buketPoint && !this.sys.game.inventory.waterbuket) {
      this.waterbuketSpriteBuket = this.add.sprite(buketPoint.x, buketPoint.y, "waterbuket");
      this.waterbuketSpriteBuket.setOrigin(0.5, 0.5);
      this.waterbuketSpriteBuket.setDisplaySize(48, 48);

      // Add physics body so player can touch it
      this.physics.add.existing(this.waterbuketSpriteBuket, true);

      // When player touches the waterbuket: add to inventory and remove sprite
      this.physics.add.overlap(
        this.player,
        this.waterbuketSpriteBuket,
        this.collectWaterbuket,
        null,
        this
      );
    }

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

  // Triggered when the player touches the waterbuket
  collectWaterbuket() {
    console.log("Collected waterbuket");

    // Play pickup sound effect
    if (this.sys.game.pickUpSound) {
      this.sys.game.pickUpSound.play();
    }

    // Add to inventory (persists across scenes - prevents respawn on return)
    this.sys.game.inventory.waterbuket = true;

    // Remove both waterbuket sprites from the map
    if (this.waterbuketSprite) {
      this.waterbuketSprite.disableBody(true, true);
    }

    if (this.waterbuketSpriteBuket) {
      this.waterbuketSpriteBuket.disableBody(true, true);
    }

    // Transition to the item screen
    this.scene.start("screen-item2");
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

    // Check proximity to NPCs for screen shake
    if (this.shakeCooldown > 0) {
      this.shakeCooldown--;
    }

    let shakeDistance = 100;
    let nearNPC = false;

    // NPC wandering behavior
    if (this.npcs) {
      this.npcs.forEach((npc) => {
        // Countdown to pick a new wander target
        npc.wanderTimer--;

        if (npc.wanderTimer <= 0) {
          // Pick a new random target near home position
          let angle = Phaser.Math.Between(0, 360);
          let distance = Phaser.Math.Between(0, npc.wanderRange);
          npc.wanderTargetX = npc.homeX + Math.cos(Phaser.Math.DegToRad(angle)) * distance;
          npc.wanderTargetY = npc.homeY + Math.sin(Phaser.Math.DegToRad(angle)) * distance;
          npc.wanderTimer = Phaser.Math.Between(120, 300); // 2-5 seconds at 60fps
        }

        // Move toward wander target
        let dx = npc.wanderTargetX - npc.x;
        let dy = npc.wanderTargetY - npc.y;
        let dist = Math.sqrt(dx * dx + dy * dy);

        if (dist > 5) {
          let moveX = (dx / dist) * npc.wanderSpeed;
          let moveY = (dy / dist) * npc.wanderSpeed;
          npc.x += moveX;
          npc.y += moveY;

          // Face movement direction
          if (Math.abs(moveX) > Math.abs(moveY)) {
            npc.setFlipX(moveX < 0);
          }
        }

        // Check distance to player for shake
        let distanceToPlayer = Phaser.Math.Distance.Between(
          this.player.x,
          this.player.y,
          npc.x,
          npc.y
        );
        if (distanceToPlayer < shakeDistance) {
          nearNPC = true;
        }
      });
    }

    if (nearNPC && this.shakeCooldown === 0) {
      this.cameras.main.shake(150, 0.005);
      this.shakeCooldown = 60; // cooldown frames (~1 second at 60fps)
    }
  }
}
