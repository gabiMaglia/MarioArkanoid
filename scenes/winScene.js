export default class WinScene extends Phaser.Scene {
  constructor() {
    super({ key: "WinScene" });
  }

  preload() {
    this.load.image("backgroundStart", "assets/images/startScene/startScreenbckGround.jpeg");
    this.load.audio("coin", "assets/sounds/coin.mp3");
  }

  create() {
    this.cameras.main.fadeIn(400, 0, 0, 0);
    this.add.image(400, 290, "backgroundStart");

    const style = { fontFamily: "mario", fill: "#740" };
    this.add.text(400, 200, "YOU WIN!", { ...style, fontSize: "48px" }).setOrigin(0.5);
    this.add
      .text(400, 280, "Score: " + (parseInt(localStorage.score) || 0), { ...style, fontSize: "20px" })
      .setOrigin(0.5);

    const back = this.add
      .text(400, 360, "RETURN TO MAIN", { ...style, fontSize: "20px" })
      .setOrigin(0.5)
      .setInteractive();

    this.coinSound = this.sound.add("coin", { volume: 0.1 });
    this.returning = false;
    const goMenu = () => {
      if (this.returning) return;
      this.returning = true;
      this.coinSound.play();
      this.scene.start("StartScene");
    };
    back.on("pointerdown", goMenu);
    this.input.keyboard.once("keydown-SPACE", goMenu);
  }
}
