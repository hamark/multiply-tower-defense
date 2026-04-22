import {
  REWARD_ENEMY_KILLED,
  REWARD_BOSS_KILLED,
  REWARD_WAVE_COMPLETE,
  REWARD_COMBO,
  PENALTY_WRONG_TOWER,
} from '../constants/GameConstants';

export class EconomySystem {
  private coins: number;
  private onChange?: (coins: number) => void;

  constructor(initialCoins: number, onChange?: (coins: number) => void) {
    this.coins = initialCoins;
    this.onChange = onChange;
  }

  getCoins(): number {
    return this.coins;
  }

  addCoins(amount: number): void {
    this.coins += amount;
    this.onChange?.(this.coins);
  }

  removeCoins(amount: number): boolean {
    if (this.coins < amount) return false;
    this.coins -= amount;
    this.onChange?.(this.coins);
    return true;
  }

  canAfford(cost: number): boolean {
    return this.coins >= cost;
  }

  rewardEnemyKilled(isBoss: boolean): void {
    this.addCoins(isBoss ? REWARD_BOSS_KILLED : REWARD_ENEMY_KILLED);
  }

  rewardWaveComplete(): void {
    this.addCoins(REWARD_WAVE_COMPLETE);
  }

  rewardCombo(): void {
    this.addCoins(REWARD_COMBO);
  }

  penalizeWrongTower(): void {
    this.coins = Math.max(0, this.coins - PENALTY_WRONG_TOWER);
    this.onChange?.(this.coins);
  }
}
