import * as Phaser from 'phaser';
import { Scene } from 'phaser';
import { EventBus } from '../EventBus';
import { TileType, ITowerConfig } from '../types/GameTypes';
import { WORLD1_GRID, WORLD1_WAYPOINTS, WORLD1_BASE } from '../constants/MapData';
import { WORLD1_FOREST } from '../constants/LevelData';
import { TOWER_CONFIGS, WORLD1_TOWERS } from '../constants/TowerData';
import * as C from '../constants/GameConstants';
import { WaveSystem } from '../systems/WaveSystem';
import { CombatSystem } from '../systems/CombatSystem';
import { QuizSystem, IActiveQuestion } from '../systems/QuizSystem';
import { EconomySystem } from '../systems/EconomySystem';
import { Tower } from '../entities/Tower';
import { Enemy } from '../entities/Enemy';

export class Game extends Scene {
    // Level config
    private levelConfig = WORLD1_FOREST;
    private grid = WORLD1_GRID;
    private waypoints = WORLD1_WAYPOINTS;

    // Systems
    private waveSystem!: WaveSystem;
    private combatSystem!: CombatSystem;
    private economySystem!: EconomySystem;

    // Towers placed by player
    private towers: Tower[] = [];

    // Game state
    private baseHealth!: number;
    private maxBaseHealth!: number;
    private totalEnemiesKilled = 0;
    private totalEnemiesPassed = 0;
    private gamePhase: 'preparation' | 'wave' | 'wave-complete' | 'game-over' = 'preparation';

    // Tower placement
    private selectedTowerConfig: ITowerConfig | null = null;
    private placementPreview: Phaser.GameObjects.Container | null = null;
    private previewRange: Phaser.GameObjects.Arc | null = null;

    // HUD elements
    private coinsText!: Phaser.GameObjects.Text;
    private waveText!: Phaser.GameObjects.Text;
    private healthText!: Phaser.GameObjects.Text;
    private healthBar!: Phaser.GameObjects.Rectangle;
    private startWaveBtn!: Phaser.GameObjects.Container;

    // Quiz
    private quizSystem!: QuizSystem;
    private quizPanel!: Phaser.GameObjects.Container;
    private quizQuestionText!: Phaser.GameObjects.Text;
    private quizInputText!: Phaser.GameObjects.Text;
    private quizHintText!: Phaser.GameObjects.Text;
    private quizPowerBarBg!: Phaser.GameObjects.Rectangle;
    private quizPowerBar!: Phaser.GameObjects.Rectangle;
    private targetHighlight: Phaser.GameObjects.Arc | null = null;
    private activeQuizTower: Tower | null = null;
    private totalMistakes = 0;

    constructor() {
        super('Game');
    }

    create() {
        this.initState();
        this.renderMap();
        this.initSystems();
        this.createHUD();
        this.createTowerPanel();
        this.createStartWaveButton();
        this.setupInput();
        this.createQuizUI();
        this.setupQuizInput();

        EventBus.emit('current-scene-ready', this);

        this.events.on('shutdown', () => this.cleanup());
    }

    private cleanup(): void {
        this.input.keyboard?.removeAllListeners();
        this.targetHighlight?.destroy();
        this.targetHighlight = null;
        this.activeQuizTower = null;
        this.waveSystem?.destroy();
        this.combatSystem?.destroy();
    }

    // ── Initialisation ──────────────────────────────────────────

    private initState(): void {
        this.baseHealth = this.levelConfig.baseHealth;
        this.maxBaseHealth = this.levelConfig.baseHealth;
        this.totalEnemiesKilled = 0;
        this.totalEnemiesPassed = 0;
        this.totalMistakes = 0;
        this.targetHighlight = null;
        this.activeQuizTower = null;
        this.gamePhase = 'preparation';
        this.towers = [];
        this.selectedTowerConfig = null;
    }

    private renderMap(): void {
        for (let row = 0; row < C.GRID_ROWS; row++) {
            for (let col = 0; col < C.GRID_COLS; col++) {
                const type = this.grid[row][col];
                let color: number;
                switch (type) {
                    case TileType.PATH:
                        color = C.COLOR_PATH;
                        break;
                    case TileType.SPAWN:
                        color = C.COLOR_SPAWN;
                        break;
                    case TileType.BASE:
                        color = C.COLOR_BASE;
                        break;
                    default:
                        color = C.COLOR_BUILDABLE;
                }

                const x = col * C.TILE_SIZE + C.TILE_SIZE / 2;
                const y = row * C.TILE_SIZE + C.TILE_SIZE / 2;
                const rect = this.add.rectangle(x, y, C.TILE_SIZE - 1, C.TILE_SIZE - 1, color);
                rect.setDepth(C.DEPTH_MAP);
                rect.setStrokeStyle(1, 0x000000, 0.15);
            }
        }

        // Base label
        const basePos = WORLD1_BASE;
        this.add
            .text(basePos.x, basePos.y, '🏰', { fontSize: '28px' })
            .setOrigin(0.5)
            .setDepth(C.DEPTH_MAP + 1);
    }

    private initSystems(): void {
        this.economySystem = new EconomySystem(this.levelConfig.initialCoins, () =>
            this.updateHUD(),
        );

        this.combatSystem = new CombatSystem(this);

        this.quizSystem = new QuizSystem(this.levelConfig.tables, {
            onCorrectAnswer: (q, d) => this.handleQuizCorrectAnswer(q, d),
            onWrongAnswer: (q) => this.handleQuizWrongAnswer(q),
        });

        this.waveSystem = new WaveSystem(
            this,
            this.levelConfig.waves,
            this.levelConfig.tables,
            this.waypoints,
            {
                onEnemyDied: (enemy) => this.handleEnemyDied(enemy),
                onEnemyReachedBase: (enemy) => this.handleEnemyReachedBase(enemy),
                onWaveComplete: (_waveNum) => this.handleWaveComplete(),
                onAllWavesComplete: () => this.handleAllWavesComplete(),
            },
        );
    }

    // ── HUD ─────────────────────────────────────────────────────

    private createHUD(): void {
        // Top bar background
        this.add
            .rectangle(C.CANVAS_WIDTH / 2, 20, C.CANVAS_WIDTH, 40, 0x000000, 0.6)
            .setDepth(C.DEPTH_HUD);

        // Coins
        this.coinsText = this.add
            .text(20, 10, '', { fontFamily: 'Arial', fontSize: '18px', color: '#ffdd57' })
            .setDepth(C.DEPTH_HUD);

        // Wave
        this.waveText = this.add
            .text(C.CANVAS_WIDTH / 2, 10, '', {
                fontFamily: 'Arial',
                fontSize: '18px',
                color: '#ffffff',
            })
            .setOrigin(0.5, 0)
            .setDepth(C.DEPTH_HUD);

        // Health bar
        const hbX = C.CANVAS_WIDTH - 200;
        this.add.rectangle(hbX, 20, 150, 14, 0x333333).setDepth(C.DEPTH_HUD);
        this.healthBar = this.add.rectangle(hbX, 20, 150, 14, 0xff4444).setDepth(C.DEPTH_HUD);

        this.healthText = this.add
            .text(C.CANVAS_WIDTH - 40, 10, '', {
                fontFamily: 'Arial',
                fontSize: '18px',
                color: '#ff6666',
            })
            .setOrigin(1, 0)
            .setDepth(C.DEPTH_HUD);

        this.updateHUD();
    }

    private createTowerPanel(): void {
        const panelY = C.CANVAS_HEIGHT - 45;

        this.add
            .rectangle(C.CANVAS_WIDTH / 2, panelY, C.CANVAS_WIDTH, 80, 0x000000, 0.7)
            .setDepth(C.DEPTH_HUD);

        const configs = WORLD1_TOWERS.map((id) => TOWER_CONFIGS[id]);
        const startX = C.CANVAS_WIDTH / 2 - (configs.length * 140) / 2 + 70;

        configs.forEach((config, i) => {
            const x = startX + i * 140;
            const color = parseInt(config.color.replace('#', ''), 16);

            const btn = this.add.container(x, panelY).setDepth(C.DEPTH_HUD);

            const bg = this.add.rectangle(0, 0, 120, 55, color, 0.85);
            bg.setStrokeStyle(2, 0xffffff, 0.5);
            btn.add(bg);

            const label = config.name;
            btn.add(
                this.add
                    .text(0, -12, label, {
                        fontFamily: 'Arial Black',
                        fontSize: '18px',
                        color: '#ffffff',
                        stroke: '#000000',
                        strokeThickness: 3,
                    })
                    .setOrigin(0.5),
            );

            btn.add(
                this.add
                    .text(0, 12, `${config.cost} 🪙`, {
                        fontFamily: 'Arial',
                        fontSize: '12px',
                        color: '#ffdd57',
                    })
                    .setOrigin(0.5),
            );

            bg.setInteractive({ useHandCursor: true });
            bg.on('pointerdown', () => this.selectTower(config));
        });
    }

    private createStartWaveButton(): void {
        this.startWaveBtn = this.add
            .container(C.CANVAS_WIDTH / 2, C.CANVAS_HEIGHT / 2 - 30)
            .setDepth(C.DEPTH_HUD);

        const bg = this.add.rectangle(0, 0, 260, 55, 0x27ae60, 0.9);
        bg.setStrokeStyle(3, 0xffffff);
        this.startWaveBtn.add(bg);

        this.startWaveBtn.add(
            this.add
                .text(0, 0, '▶  Lancer la vague', {
                    fontFamily: 'Arial Black',
                    fontSize: '20px',
                    color: '#ffffff',
                })
                .setOrigin(0.5),
        );

        bg.setInteractive({ useHandCursor: true });
        bg.on('pointerdown', () => this.startWave());
    }

    private updateHUD(): void {
        this.coinsText?.setText(`🪙 ${this.economySystem?.getCoins() ?? 0}`);

        const waveNum = Math.max(1, this.waveSystem?.getCurrentWaveNumber() ?? 1);
        const totalWaves = this.waveSystem?.getTotalWaves() ?? 5;
        this.waveText?.setText(`Vague ${waveNum} / ${totalWaves}`);

        this.healthText?.setText(`❤️ ${this.baseHealth}`);
        if (this.healthBar) {
            this.healthBar.width = 150 * (this.baseHealth / this.maxBaseHealth);
        }
    }

    // ── Input & Tower Placement ─────────────────────────────────

    private setupInput(): void {
        this.input.on('pointermove', (p: Phaser.Input.Pointer) => this.handlePointerMove(p));
        this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
            if (p.rightButtonDown()) {
                this.deselectTower();
            }
        });
        this.input.keyboard?.on('keydown-ESC', () => this.deselectTower());
    }

    private selectTower(config: ITowerConfig): void {
        if (!this.economySystem.canAfford(config.cost)) return;
        this.selectedTowerConfig = config;
    }

    private deselectTower(): void {
        this.selectedTowerConfig = null;
        this.clearPreview();
    }

    private handlePointerMove(pointer: Phaser.Input.Pointer): void {
        this.clearPreview();
        if (!this.selectedTowerConfig) return;

        const col = Math.floor(pointer.x / C.TILE_SIZE);
        const row = Math.floor(pointer.y / C.TILE_SIZE);

        if (this.isValidPlacement(col, row)) {
            this.showPreview(col, row);
        }
    }

    private isValidPlacement(col: number, row: number): boolean {
        if (col < 0 || col >= C.GRID_COLS || row < 0 || row >= C.GRID_ROWS) return false;
        if (this.grid[row][col] !== TileType.BUILDABLE) return false;
        const px = col * C.TILE_SIZE + C.TILE_SIZE / 2;
        const py = row * C.TILE_SIZE + C.TILE_SIZE / 2;
        return !this.towers.some((t) => t.x === px && t.y === py);
    }

    private showPreview(col: number, row: number): void {
        const config = this.selectedTowerConfig!;
        const x = col * C.TILE_SIZE + C.TILE_SIZE / 2;
        const y = row * C.TILE_SIZE + C.TILE_SIZE / 2;
        const color = parseInt(config.color.replace('#', ''), 16);

        this.previewRange = this.add.circle(x, y, config.range, 0xffffff, 0.1);
        this.previewRange.setStrokeStyle(1, 0xffffff, 0.4);
        this.previewRange.setDepth(C.DEPTH_TOWER - 1);

        this.placementPreview = this.add.container(x, y);
        this.placementPreview.add(
            this.add.rectangle(0, 0, C.TILE_SIZE - 8, C.TILE_SIZE - 8, color, 0.5),
        );
        this.placementPreview.setDepth(C.DEPTH_TOWER - 1);
        this.placementPreview.setInteractive(
            new Phaser.Geom.Rectangle(
                -(C.TILE_SIZE / 2),
                -(C.TILE_SIZE / 2),
                C.TILE_SIZE,
                C.TILE_SIZE,
            ),
            Phaser.Geom.Rectangle.Contains,
        );
        this.placementPreview.on('pointerdown', () => this.placeTower(col, row));
    }

    private clearPreview(): void {
        this.previewRange?.destroy();
        this.previewRange = null;
        this.placementPreview?.destroy();
        this.placementPreview = null;
    }

    private placeTower(col: number, row: number): void {
        const config = this.selectedTowerConfig;
        if (!config) return;
        if (!this.isValidPlacement(col, row)) return;
        if (!this.economySystem.removeCoins(config.cost)) return;

        this.towers.push(new Tower(this, config, col, row));
        this.clearPreview();

        if (!this.economySystem.canAfford(config.cost)) {
            this.deselectTower();
        }
    }

    // ── Wave Control ────────────────────────────────────────────

    private startWave(): void {
        if (this.gamePhase === 'game-over') return;
        if (this.waveSystem.startNextWave()) {
            this.gamePhase = 'wave';
            this.startWaveBtn.setVisible(false);
            this.updateHUD();
        }
    }

    // ── Quiz ────────────────────────────────────────────────────

    private createQuizUI(): void {
        const cx = C.CANVAS_WIDTH / 2;
        const cy = 380;

        this.quizPanel = this.add.container(cx, cy).setDepth(C.DEPTH_QUIZ);

        const bg = this.add.rectangle(0, 0, 400, 160, 0x000000, 0.75);
        bg.setStrokeStyle(2, 0xffffff, 0.3);
        this.quizPanel.add(bg);

        // Power bar
        this.quizPowerBarBg = this.add.rectangle(0, -50, 350, 12, 0x333333);
        this.quizPanel.add(this.quizPowerBarBg);
        this.quizPowerBar = this.add.rectangle(0, -50, 350, 12, 0x00ff00);
        this.quizPanel.add(this.quizPowerBar);

        this.quizQuestionText = this.add
            .text(0, -20, '', {
                fontFamily: 'Arial Black',
                fontSize: '32px',
                color: '#ffffff',
                align: 'center',
            })
            .setOrigin(0.5);
        this.quizPanel.add(this.quizQuestionText);

        this.quizInputText = this.add
            .text(0, 25, '', {
                fontFamily: 'Arial Black',
                fontSize: '36px',
                color: '#ffdd57',
                align: 'center',
            })
            .setOrigin(0.5);
        this.quizPanel.add(this.quizInputText);

        this.quizHintText = this.add
            .text(0, 62, 'Tape ta réponse puis Entrée ↵', {
                fontFamily: 'Arial',
                fontSize: '12px',
                color: '#aaaaaa',
                align: 'center',
            })
            .setOrigin(0.5);
        this.quizPanel.add(this.quizHintText);

        this.quizPanel.setVisible(false);
    }

    private setupQuizInput(): void {
        this.input.keyboard?.on('keydown', (event: KeyboardEvent) => {
            if (this.gamePhase !== 'wave') return;
            if (!this.quizSystem.getCurrentQuestion()) return;

            if (event.key >= '0' && event.key <= '9') {
                this.quizSystem.addDigit(event.key);
                this.updateQuizUI();
            } else if (event.key === 'Backspace') {
                this.quizSystem.removeDigit();
                this.updateQuizUI();
            } else if (event.key === 'Enter') {
                this.handleQuizSubmit();
            }
        });
    }

    private handleQuizSubmit(): void {
        this.quizSystem.submitAnswer();
        this.updateQuizUI();
    }

    private handleQuizCorrectAnswer(question: IActiveQuestion, damage: number): void {
        if (!question.enemy.getIsAlive()) return;

        this.combatSystem.fireAt(question.tower, question.enemy, damage);

        // Speed feedback label
        const elapsed = Date.now() - question.startTime;
        let speedLabel = '';
        let flashColor = 0x00ff00;
        if (elapsed < C.SPEED_FAST_MS) {
            speedLabel = '⚡ Critique !';
            flashColor = 0xffdd00;
        } else if (elapsed < C.SPEED_MEDIUM_MS) {
            speedLabel = '🔥 Rapide !';
            flashColor = 0x00ff00;
        }

        // Green/gold flash
        const flash = this.add
            .rectangle(C.CANVAS_WIDTH / 2, 380, 400, 160, flashColor, 0.3)
            .setDepth(C.DEPTH_QUIZ + 1);
        this.tweens.add({
            targets: flash,
            alpha: 0,
            duration: 300,
            onComplete: () => flash.destroy(),
        });

        // Equation + speed floating text
        const eqLabel = `${question.factorA} × ${question.factorB} = ${question.answer} ✓`;
        const fullLabel = speedLabel ? `${eqLabel}\n${speedLabel}` : eqLabel;
        const fb = this.add
            .text(question.enemy.x, question.enemy.y - 30, fullLabel, {
                fontFamily: 'Arial Black',
                fontSize: '14px',
                color: elapsed < C.SPEED_FAST_MS ? '#ffdd00' : '#00ff00',
                stroke: '#000000',
                strokeThickness: 2,
                align: 'center',
            })
            .setOrigin(0.5)
            .setDepth(C.DEPTH_EFFECTS);

        this.tweens.add({
            targets: fb,
            y: fb.y - 40,
            alpha: 0,
            duration: 1200,
            onComplete: () => fb.destroy(),
        });
    }

    private handleQuizWrongAnswer(_question: IActiveQuestion): void {
        this.totalMistakes++;
        this.economySystem.removeCoins(C.PENALTY_WRONG_ANSWER);

        // Red flash
        const flash = this.add
            .rectangle(C.CANVAS_WIDTH / 2, 380, 400, 160, 0xff0000, 0.3)
            .setDepth(C.DEPTH_QUIZ + 1);
        this.tweens.add({
            targets: flash,
            alpha: 0,
            duration: 300,
            onComplete: () => flash.destroy(),
        });

        // Shake quiz panel
        this.tweens.add({
            targets: this.quizPanel,
            x: this.quizPanel.x - 10,
            duration: 50,
            yoyo: true,
            repeat: 3,
        });

        this.updateHUD();
    }

    private updateQuizUI(): void {
        if (this.gamePhase !== 'wave') {
            this.quizPanel?.setVisible(false);
            return;
        }

        this.quizPanel.setVisible(true);
        const question = this.quizSystem?.getCurrentQuestion();

        if (!question) {
            this.quizQuestionText.setText('⏳ En attente...');
            this.quizInputText.setText('');
            this.quizHintText.setVisible(false);
            return;
        }

        this.quizQuestionText.setText(`${question.factorA} × ${question.factorB} = ?`);
        const input = this.quizSystem.getPlayerInput();
        this.quizInputText.setText(input || '...');
        this.quizHintText.setVisible(true);

        // Update power bar based on elapsed time
        const elapsed = Date.now() - question.startTime;
        const maxTime = C.SPEED_SLOW_MS;
        const ratio = Math.max(0, 1 - elapsed / maxTime);
        this.quizPowerBar.width = 350 * ratio;

        if (elapsed < C.SPEED_FAST_MS) {
            this.quizPowerBar.setFillStyle(0x00ff00);
        } else if (elapsed < C.SPEED_MEDIUM_MS) {
            this.quizPowerBar.setFillStyle(0xffff00);
        } else {
            this.quizPowerBar.setFillStyle(0xff6600);
        }
    }

    private updateTargetHighlight(): void {
        const question = this.quizSystem?.getCurrentQuestion();

        // Tower range display
        const newTower = question?.tower ?? null;
        if (newTower !== this.activeQuizTower) {
            this.activeQuizTower?.hideRange();
            newTower?.showRange();
            this.activeQuizTower = newTower;
        }

        if (!question || !question.enemy.getIsAlive()) {
            if (this.targetHighlight) {
                this.targetHighlight.destroy();
                this.targetHighlight = null;
            }
            return;
        }

        const enemy = question.enemy;

        if (!this.targetHighlight) {
            this.targetHighlight = this.add.circle(enemy.x, enemy.y, 28, 0xffff00, 0);
            this.targetHighlight.setStrokeStyle(3, 0xffff00, 0.8);
            this.targetHighlight.setDepth(C.DEPTH_ENEMY - 1);
            this.tweens.add({
                targets: this.targetHighlight,
                scaleX: 1.3,
                scaleY: 1.3,
                duration: 400,
                yoyo: true,
                repeat: -1,
            });
        }

        this.targetHighlight.setPosition(enemy.x, enemy.y);
    }

    // ── Event Handlers ──────────────────────────────────────────

    private handleEnemyDied(enemy: Enemy): void {
        this.totalEnemiesKilled++;
        this.economySystem.rewardEnemyKilled(enemy.getConfig().id === 'boss');
        this.updateHUD();
    }

    private handleEnemyReachedBase(_enemy: Enemy): void {
        this.totalEnemiesPassed++;
        this.baseHealth = Math.max(0, this.baseHealth - 1);
        this.cameras.main.shake(200, 0.005);

        if (this.baseHealth <= 0) {
            this.triggerGameOver('base-destroyed');
        }
        this.updateHUD();
    }

    private handleWaveComplete(): void {
        if (this.gamePhase === 'game-over') return;
        this.economySystem.rewardWaveComplete();
        this.gamePhase = 'wave-complete';

        if (this.waveSystem.hasMoreWaves()) {
            this.startWaveBtn.setVisible(true);
        }
        this.updateHUD();
    }

    private handleAllWavesComplete(): void {
        if (this.gamePhase !== 'game-over') {
            this.triggerGameOver('waves-complete');
        }
    }

    private triggerGameOver(reason: 'waves-complete' | 'base-destroyed'): void {
        if (this.gamePhase === 'game-over') return;
        this.gamePhase = 'game-over';
        this.startWaveBtn.setVisible(false);

        let stars = 1;
        if (this.totalEnemiesPassed < 3) stars = 2;
        if (this.totalEnemiesPassed === 0) stars = 3;
        if (reason === 'base-destroyed') stars = 0;

        this.time.delayedCall(800, () => {
            this.scene.start('GameOver', {
                reason,
                stars,
                enemiesKilled: this.totalEnemiesKilled,
                enemiesPassed: this.totalEnemiesPassed,
                waveNumber: this.waveSystem.getCurrentWaveNumber(),
                totalWaves: this.waveSystem.getTotalWaves(),
                mistakes: this.totalMistakes,
            });
        });
    }

    // ── Feedback ─────────────────────────────────────────────────

    // ── Main Loop ───────────────────────────────────────────────

    override update(time: number, delta: number): void {
        if (this.gamePhase === 'game-over') return;

        this.waveSystem?.update(time, delta);
        this.combatSystem?.update(time, delta);

        if (this.gamePhase === 'wave') {
            this.quizSystem?.update(this.towers, this.waveSystem?.getEnemies() ?? []);
        }
        this.updateQuizUI();
        this.updateTargetHighlight();
    }
}
