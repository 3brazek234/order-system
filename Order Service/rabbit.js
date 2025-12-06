const amqp = require("amqplib");

class RabbitMQConnection {
  constructor() {
    this.connection = null;
    this.channel = null;
    this.connected = false;
  }

  async connect() {
    // لو متصل بالفعل، اخرج ومتاعملش حاجة
    if (this.connected && this.channel) return;

    try {
      console.log(`⌛️ Connecting to Rabbit-MQ Server...`);

      this.connection = await amqp.connect(
        `amqp://${rmqUser}:${rmqPass}@${rmqhost}:5672`
      );

      console.log(`✅ Rabbit MQ Connection is ready`);
      this.connected = true;

      this.channel = await this.connection.createChannel();

      console.log(`🛸 Created RabbitMQ Channel successfully`);
    } catch (error) {
      console.error("Connection Error:", error);
      console.error(`❌ Not connected to MQ Server`);
      this.connected = false;
    }
  }

  async sendToQueue(queue, message) {
    try {
      if (!this.channel) {
        await this.connect();
      }
      await this.channel.assertQueue(queue, { durable: true });
      this.channel.sendToQueue(queue, Buffer.from(JSON.stringify(message)));

      console.log(`📩 Message sent to queue: ${queue}`);
    } catch (error) {
      console.error("Sending Error:", error);
      throw error;
    }
  }
  async consume(queue, callback) {
    try {
      if (!this.channel) await this.connect();

      await this.channel.assertQueue(queue, { durable: true });
      this.channel.consume(queue, (msg) => {
        if (msg !== null) {
          const content = JSON.parse(msg.content.toString());
          callback(content);
          this.channel.ack(msg);
        }
      });
      console.log(`👀 Waiting for messages in ${queue}...`);
    } catch (error) {
      console.error(error);
    }
  }
}
const mqConnection = new RabbitMQConnection();

module.exports = mqConnection;
