// ===== STATE =====
let state = "menu"

// ===== PLAYER 1 =====
let p1 = { x: 24, y: 24, angle: 0, hp: 100, score: 0 }

// ===== PLAYER 2 =====
let p2 = { x: 40, y: 40, angle: 0, hp: 100, score: 0 }

// ===== CONFIG =====
let FOV = Math.PI / 3
let depth = 100

// ===== MAP =====
let map = [
    [1, 1, 1, 1, 1, 1, 1, 1],
    [1, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 1, 0, 1, 0, 0, 1],
    [1, 0, 1, 0, 1, 0, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 1, 0, 1, 0, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 1],
    [1, 1, 1, 1, 1, 1, 1, 1]
]

// ===== ENEMIES =====
let enemies = []

function spawnEnemy() {
    enemies.push({
        x: randint(20, 120),
        y: randint(20, 120),
        hp: 2
    })
}

// ===== RANKING =====
let highscore = settings.readNumber("highscore") || 0

// ===== UPDATE =====
game.onUpdate(function () {

    if (state == "menu") {
        screen.fill(0)
        screen.print("SURVIVAL DOOM", 20, 30, 7)
        screen.print("A SOLO", 40, 50, 7)
        screen.print("B MULTI", 40, 60, 7)
        screen.print("HIGH:" + highscore, 30, 80, 7)
        return
    }

    screen.fill(1)

    // ===== RENDER =====
    for (let x = 0; x < 160; x++) {
        let rayAngle = (p1.angle - FOV / 2) + (x / 160) * FOV

        let distance = 0
        let hit = false

        while (!hit && distance < depth) {
            distance += 0.5

            let tx = Math.floor((p1.x + Math.cos(rayAngle) * distance) / 16)
            let ty = Math.floor((p1.y + Math.sin(rayAngle) * distance) / 16)

            if (map[ty][tx] == 1) hit = true
        }

        let h = 80 / distance
        screen.drawLine(x, 60 - h, x, 60 + h, 9)
    }
    // ===== ENEMIES =====
    for (let e of enemies) {
        if (e.hp <= 0) continue

        let dx = p1.x - e.x
        let dy = p1.y - e.y
        let dist = Math.sqrt(dx * dx + dy * dy)

        e.x += dx / dist * 0.4
        e.y += dy / dist * 0.4

        if (dist < 10) p1.hp -= 0.2

        let ang = Math.atan2(dy, dx) - p1.angle
        let size = 200 / dist
        let sx = 80 + Math.tan(ang) * 80

        screen.fillRect(sx, 60 - size / 2, size, size, 2)
    }

    // ===== SPAWN CONSTANTE =====
    if (Math.percentChance(3)) spawnEnemy()

    // ===== SCORE =====
    p1.score += 0.05

    // ===== HUD =====
    screen.print("HP:" + Math.floor(p1.hp), 2, 2, 7)
    screen.print("SCORE:" + Math.floor(p1.score), 2, 12, 7)

    // ===== GAME OVER =====
    if (p1.hp <= 0) {
        if (p1.score > highscore) {
            highscore = p1.score
            settings.writeNumber("highscore", highscore)
        }
        game.over(false)
    }
})

// ===== START =====
controller.A.onEvent(ControllerButtonEvent.Pressed, function () {
    if (state == "menu") {
        state = "game"
        spawnEnemy()
    }
})

// ===== MULTI MODE =====
controller.B.onEvent(ControllerButtonEvent.Pressed, function () {
    if (state == "menu") {
        state = "multi"
        spawnEnemy()
    }
})

// ===== SHOOT =====
controller.A.onEvent(ControllerButtonEvent.Repeated, function () {
    for (let e of enemies) {
        let dx = e.x - p1.x
        let dy = e.y - p1.y
        let dist = Math.sqrt(dx * dx + dy * dy)

        let ang = Math.atan2(dy, dx)
        let diff = Math.abs(ang - p1.angle)

        if (diff < 0.3 && dist < 80) {
            e.hp = 0
            p1.score += 10
        }
    }
})
// ===== MOVE =====
controller.left.onEvent(ControllerButtonEvent.Pressed, function () {
    p1.angle -= 0.1
})

controller.right.onEvent(ControllerButtonEvent.Pressed, function () {
    p1.angle += 0.1
})

controller.up.onEvent(ControllerButtonEvent.Pressed, function () {
    p1.x += Math.cos(p1.angle) * 3
    p1.y += Math.sin(p1.angle) * 3
})

controller.down.onEvent(ControllerButtonEvent.Pressed, function () {
    p1.x -= Math.cos(p1.angle) * 3
    p1.y -= Math.sin(p1.angle) * 3
})