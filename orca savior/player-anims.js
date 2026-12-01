// Find an object by name across every object layer, so it does not matter
// what the object layer is called in Tiled.
function findMapObject(map, name) {
  if (!map || !map.objects) {
    return null;
  }

  for (let i = 0; i < map.objects.length; i++) {
    let objectLayer = map.objects[i];
    let found = objectLayer.objects.find(function (obj) {
      return obj.name === name;
    });

    if (found) {
      return found;
    }
  }

  return null;
}

// Create the player walking animations once and share them across scenes.
// The "bella" spritesheet is 4 columns x 4 rows of 48x64 frames:
//   row 0 = down, row 1 = left, row 2 = right, row 3 = up
function createPlayerAnimations(scene) {
  if (scene.anims.exists("left")) {
    return;
  }

  scene.anims.create({
    key: "down",
    frames: [
      { key: "bella", frame: 0 },
      { key: "bella", frame: 1 },
      { key: "bella", frame: 2 },
      { key: "bella", frame: 3 },
    ],
    frameRate: 10,
    repeat: -1,
  });

  scene.anims.create({
    key: "left",
    frames: [
      { key: "bella", frame: 4 },
      { key: "bella", frame: 5 },
      { key: "bella", frame: 6 },
      { key: "bella", frame: 7 },
    ],
    frameRate: 10,
    repeat: -1,
  });

  scene.anims.create({
    key: "right",
    frames: [
      { key: "bella", frame: 8 },
      { key: "bella", frame: 9 },
      { key: "bella", frame: 10 },
      { key: "bella", frame: 11 },
    ],
    frameRate: 10,
    repeat: -1,
  });

  scene.anims.create({
    key: "up",
    frames: [
      { key: "bella", frame: 12 },
      { key: "bella", frame: 13 },
      { key: "bella", frame: 14 },
      { key: "bella", frame: 15 },
    ],
    frameRate: 10,
    repeat: -1,
  });
}
