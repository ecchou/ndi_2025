const settings = document.getElementById("settings");
const snakeParent = document.getElementById("snake");

const sprite = "assets/settings.svg";

interface Coords {
    x: number,
    y: number
}

interface Cell {
    coords: Coords, // origin top right
    nextCoords: Coords, // coords
}

let cells: Cell[] = [];  // first one is head
let active: boolean;
let direction: number; // 0 bottom, 1 right, 2 up, 3 left
let size: number;

let interval: number = 1000; // ms
let expected: number;

const rect = settings?.getBoundingClientRect();
const initX = rect?.x;
const initY = rect?.y;

const tileSize = 48;
const maxX = Math.floor(window.screen.width/tileSize);
const maxY = Math.floor(window.screen.height/tileSize);

document.onkeydown = checkKey;

function checkKey(e: KeyboardEvent) {

    if (!active)
        return;

    switch (e.key){
        case "ArrowDown":
            direction = 0;
            break;
        case "ArrowRight":
            direction = 1;
            break;
        case "ArrowUp":
            direction = 2;
            break;
        case "ArrowLeft":
            direction = 3;
            break;
    }

}

function draw(){

    if (snakeParent == null) return; // prcq typescript lol

    for (let child of snakeParent.children){
        snakeParent.removeChild(child);
    }

    for (const cell of cells){
        const x = 48*(cell.coords.x + 1);
        const y = 48*(cell.coords.y + 1);

        let el = document.createElement("img");
        el.src = sprite;
        el.style.position = "absolute";
        el.style.right = x + "px";
        el.style.top = y + "px";
        snakeParent.appendChild(el);
    }

}

function getHeadNext(current: Coords) {

    let delta: Coords = {x: 1, y: 0};
    let ret: Coords = {x: 0, y: 0};

    switch (direction){
        case 0: delta = {x: 1, y: 0};
        case 1: delta = {x: 0, y: -1};
        case 2: delta = {x: -1, y: 0};
        case 3: delta = {x: 0, y: 1};
    }

    ret.x = current.x + delta.x;
    ret.y = current.y + delta.y;

    return ret;

}

function start() {
    let head: Cell = {coords: {x: 0, y: 0}, nextCoords: {x: 1, y: 0}}

    cells.push(head);
    active = true;
    direction = 0;
    size = 1;
    expected = Date.now() + interval;
    setTimeout(tick, interval);
}

function move() {

    // update cells
    cells[0].coords = getHeadNext(cells[0].coords);
    for (let i = 1; i < size; i++){
        cells[i].coords = cells[i].nextCoords;
        cells[i].nextCoords = cells[i-1].coords;
    }

    // check mort
    for (let i = 1; i < size; i++){
        if (cells[i].coords.x === cells[0].coords.x &&
            cells[i].coords.y === cells[0].coords.y
        ) {
            die();
        }
    }
    if (cells[0].coords.x > maxX ||
        cells[0].coords.y > maxY ||
        cells[0].coords.x < 0 ||
        cells[0].coords.y < 0
    ) {
        die();
    }

}

function die() {
    active = false;
}

function tick() {
    var dt = Date.now() - expected; // reajust

    move();
    draw();

    expected += interval;

    // except if dead
    if (active){
        setTimeout(tick, Math.max(0, interval - dt));
    }

}
