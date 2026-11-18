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
// The "char" spritesheet is 4 columns x 4 rows of 48x64 frames:
//   row 0 = down, row 1 = left, row 2 = right, row 3 = up
function createPlayerAnimations(scene) {
  if (scene.anims.exists("left")) {
    return;
  }

  scene.anims.create({
    key: "down",
    frames: [
      { key: "char", frame: 0 },
      { key: "char", frame: 1 },
      { key: "char", frame: 2 },
      { key: "char", frame: 3 },
    ],
    frameRate: 10,
    repeat: -1,
  });

  scene.anims.create({
    key: "left",
    frames: [
      { key: "char", frame: 4 },
      { key: "char", frame: 5 },
      { key: "char", frame: 6 },
      { key: "char", frame: 7 },
    ],
    frameRate: 10,
    repeat: -1,
  });

  scene.anims.create({
    key: "right",
    frames: [
      { key: "char", frame: 8 },
      { key: "char", frame: 9 },
      { key: "char", frame: 10 },
      { key: "char", frame: 11 },
    ],
    frameRate: 10,
    repeat: -1,
  });

  scene.anims.create({
    key: "up",
    frames: [
      { key: "char", frame: 12 },
      { key: "char", frame: 13 },
      { key: "char", frame: 14 },
      { key: "char", frame: 15 },
    ],
    frameRate: 10,
    repeat: -1,
  });
}
