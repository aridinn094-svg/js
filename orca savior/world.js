class world extends Phaser.Scene {
  constructor() {
    super("world");
  }

  // incoming data from scene below
  init(data) {
    this.returnData = data || {};
    this.isLeaving = false;
  }

  preload() {
    // Step 1, load JSON
    this.load.tilemapTiledJSON("worldmap","assets/map-level1-world.tmj");

    // this.load.image("road", "assets/road.png");
    if (!this.textures.exists("village32x32")) {
      this.load.image("village32x32","assets/village32x32.png");
    }
    if (!this.textures.exists("Buildings32x32")) {
      this.load.image("Buildings32x32","assets/Buildings32x32.png");
    }
    if (!this.textures.exists("City-01")) {
      this.load.image("City-01","assets/City-01.png");
    }

    if (!this.textures.exists("bella")) {
      this.load.spritesheet("bella", "assets/bella.png", {
        frameWidth: 48,
        frameHeight: 64,
      });
    }

    if (!this.textures.exists("orcaFriend")) {
      this.load.image("orcaFriend", "assets/orcaFriend.png");
    }

  }

  create() {
    console.log("*** world scene");

    //Step 3 - Create the map from main
    let map = this.make.tilemap({key:'worldmap'}); 

    // Step 4 Load the game tiles
    // 1st parameter is name in Tiled,
    // 2nd parameter is key in Preload
    let villageTiles = map.addTilesetImage("village32x32", "village32x32");
    let buildingsTiles = map.addTilesetImage("Buildings32x32", "Buildings32x32");
    let cityTiles = map.addTilesetImage("City-01", "City-01");

    let tilesArray = [ villageTiles, buildingsTiles, cityTiles ]
    
    // Step 5  Load in layers by layers 
    this.groundLayer = map.createLayer("groundLayer", tilesArray, 0, 0);
    this.flowerLayer = map.createLayer("flowerLayer", tilesArray, 0, 0);
    this.buildingLayer = map.createLayer("buildingLayer", tilesArray, 0, 0);
    this.itemsLayer = map.createLayer("itemsLayer", tilesArray, 0, 0);
    this.thingsLayer = map.createLayer("thingsLayer", tilesArray, 0, 0);
    this.otherthingsLayer = map.createLayer("otherthingsLayer", tilesArray, 0, 0);

      

    // Create the shared player walking animations
    createPlayerAnimations(this);

    // Ensure background music is playing (persists across scenes)
    if (this.sys.game.bgMusic) {
      if (!this.sys.game.bgMusic.isPlaying) {
        this.sys.game.bgMusic.play();
      }
    }

    this.physics.world.bounds.width = this.groundLayer.width;
    this.physics.world.bounds.height = this.groundLayer.height;

    // Spawn the player at the "start" point from the Tiled object layer,
    // or at the saved position when coming back from the house.
    let startPoint = map.findObject("objectLayer", function (obj) {
      return obj.name === "start";
    });

    let spawnX = this.returnData.returnX !== undefined ? this.returnData.returnX : startPoint.x;
    let spawnY = this.returnData.returnY !== undefined ? this.returnData.returnY : startPoint.y;

    this.player = this.physics.add.sprite(spawnX, spawnY, 'bella');

    // Keep the collision body at the character's feet
    this.player.body.setSize(30, 36);
    this.player.body.setOffset(9, 14);

    this.player.setCollideWorldBounds(true); // don't go out of the this.map

    // // create the arrow keys
     this.cursors = this.input.keyboard.createCursorKeys();

    // // camera follow player
    this.cameras.main.startFollow(this.player);


    this.buildingLayer.setCollisionByExclusion(-1, true);
    this.thingsLayer.setCollisionByExclusion(-1, true);
    this.otherthingsLayer.setCollisionByExclusion(-1, true);

    this.physics.add.collider(this.player, this.buildingLayer);
    this.physics.add.collider(this.player, this.thingsLayer);
    this.physics.add.collider(this.player, this.otherthingsLayer);

    // Create a trigger area from the "enter1" rectangle in Tiled
    let enter1 = map.findObject("objectLayer", function (obj) {
      return obj.name === "enter1";
    });

    if (enter1) {
      this.enter1Zone = this.add.zone(
        enter1.x + enter1.width / 2,
        enter1.y + enter1.height / 2,
        enter1.width,
        enter1.height
      );

      this.physics.add.existing(this.enter1Zone, true);
      this.physics.add.overlap(this.player, this.enter1Zone, this.enterHouse1, null, this);

      // Where the player should reappear when leaving the house
      this.enter1ReturnX = enter1.x + enter1.width / 2;
      this.enter1ReturnY = enter1.y + enter1.height + 30;
    }

    // Create a trigger area from the "enter2" rectangle in Tiled
    let enter2 = map.findObject("objectLayer", function (obj) {
      return obj.name === "enter2";
    });

    if (enter2) {
      this.enter2Zone = this.add.zone(
        enter2.x + enter2.width / 2,
        enter2.y + enter2.height / 2,
        enter2.width,
        enter2.height
      );

      this.physics.add.existing(this.enter2Zone, true);
      this.physics.add.overlap(this.player, this.enter2Zone, this.enterHouse2, null, this);

      // Where the player should reappear when leaving house 2
      this.enter2ReturnX = enter2.x + enter2.width / 2;
      this.enter2ReturnY = enter2.y + enter2.height + 30;
    }

    // Create a trigger area for the "sign1" object
    let sign1 = map.findObject("objectLayer", function (obj) {
      return obj.name === "sign1";
    });

    if (sign1) {
      this.sign1Zone = this.add.zone(
        sign1.x + sign1.width / 2,
        sign1.y + sign1.height / 2,
        sign1.width,
        sign1.height
      );

      this.physics.add.existing(this.sign1Zone, true);

      this.sign1Text = this.add.text(
        this.cameras.main.centerX,
        this.cameras.main.centerY,
        "hello world! and welcome",
        {
          font: "24px Courier",
          fill: "#ffffff",
          backgroundColor: "#000000",
          padding: { x: 20, y: 12 },
          align: "center",
        }
      );

      this.sign1Text.setOrigin(0.5, 0.5);
      this.sign1Text.setScrollFactor(0);
      this.sign1Text.setDepth(1000);
      this.sign1Text.setVisible(false);
    }

    // Create a trigger area for the "stopstation1" object
    let stopstation1 = map.findObject("objectLayer", function (obj) {
      return obj.name === "stopstation1";
    });

    if (stopstation1) {
      this.stopstation1Zone = this.add.zone(
        stopstation1.x + stopstation1.width / 2,
        stopstation1.y + stopstation1.height / 2,
        stopstation1.width,
        stopstation1.height
      );

      this.physics.add.existing(this.stopstation1Zone, true);

      this.stopstation1Text = this.add.text(
        this.cameras.main.centerX,
        this.cameras.main.centerY,
        "You might need a key for this",
        {
          font: "24px Courier",
          fill: "#ffffff",
          backgroundColor: "#000000",
          padding: { x: 20, y: 12 },
          align: "center",
        }
      );

      this.stopstation1Text.setOrigin(0.5, 0.5);
      this.stopstation1Text.setScrollFactor(0);
      this.stopstation1Text.setDepth(1000);
      this.stopstation1Text.setVisible(false);

    }

    // Create a trigger area for the "exit1" object - leads to map-level2-world
    let exit1 = map.findObject("objectLayer", function (obj) {
      return obj.name === "exit1";
    });

    if (exit1) {
      this.exit1Zone = this.add.zone(
        exit1.x + exit1.width / 2,
        exit1.y + exit1.height / 2,
        exit1.width,
        exit1.height
      );

      this.physics.add.existing(this.exit1Zone, true);
      this.physics.add.overlap(this.player, this.exit1Zone, this.enterLevel2, null, this);
    }

    // Create the orcaFriend sprite at the "orca" object position
    let orcaPoint = map.findObject("objectLayer", function (obj) {
      return obj.name === "orca";
    });

    if (orcaPoint) {
      this.orcaFriend = this.add.sprite(
        orcaPoint.x + orcaPoint.width / 2,
        orcaPoint.y + orcaPoint.height / 2,
        "orcaFriend"
      );

      // Scale down to fit inside the orca box area
      this.orcaFriend.setDisplaySize(orcaPoint.width, orcaPoint.height);

      // Add a physics body so the player can collide with it
      this.physics.add.existing(this.orcaFriend, true);
      this.physics.add.collider(this.player, this.orcaFriend);
    }

  } /////////////////// end of create //////////////////////////////

  update() {

    // Show the sign text while the player is inside the "sign1" area
    if (this.sign1Zone) {
      this.sign1Text.setVisible(this.physics.overlap(this.player, this.sign1Zone));
    }

    // Show the stopstation text while the player is inside the "stopstation1" area
    if (this.stopstation1Zone) {
      this.stopstation1Text.setVisible(this.physics.overlap(this.player, this.stopstation1Zone));
    }

    if (this.cursors.left.isDown) {
      this.player.body.setVelocityX(-200);
      this.player.anims.play("left", true); // walk left
    } 
    else if (this.cursors.right.isDown) {
      this.player.body.setVelocityX(200);
      this.player.anims.play("right", true);
    } else if (this.cursors.up.isDown) {
      this.player.body.setVelocityY(-200);
      this.player.anims.play("up", true);
      //console.log('up');
    } else if (this.cursors.down.isDown) {
      this.player.body.setVelocityY(200);
      this.player.anims.play("down", true);
      //console.log('down');
    } else {
      this.player.anims.stop();
      this.player.body.setVelocity(0, 0);
    }
  } /////////////////// end of update //////////////////////////////

  // Triggered when the player walks into the "enter1" area
  enterHouse1() {
    // Only start the scene transition once
    if (this.isLeaving) {
      return;
    }

    this.isLeaving = true;
    console.log("Entering house 1");

    this.scene.start("house1", {
      returnX: this.enter1ReturnX,
      returnY: this.enter1ReturnY,
    });
  }

  // Triggered when the player walks into the "enter2" area
  enterHouse2() {
    // Only start the scene transition once
    if (this.isLeaving) {
      return;
    }

    this.isLeaving = true;
    console.log("Entering house 2");

    this.scene.start("house2", {
      returnX: this.enter2ReturnX,
      returnY: this.enter2ReturnY,
    });
  }

  // Triggered when the player walks into the "exit1" area
  enterLevel2() {
    console.log("Entering level 2");

    this.scene.start("level2");
  }

  // Function to jump to room1
  room1(player, tile) {
    console.log("room1 function");
  }
} //////////// end of class world ////////////////////////
