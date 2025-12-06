const amqp = require("amqplib");

class RabbitMQConnection {
  constructor() {
    this.connection = null;
    this.channel = null;
    this.connected = false;
  }
  async connect() {
    if (this.channel && this.connected) return;
    try {
      console.log(`⌛️ Connecting to Rabbit-MQ Server...`);

      this.connection = await amqp.connect(
        `amqp://user:password@localhost:5673`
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
          console.log(`👀 Message received from queue: ${queue}`);
          console.log(msg.content.toString());
          this.channel.ack(msg);
        }
      });
    } catch (error) {
      console.error("Consuming Error:", error);
      throw error;
    }
  }
}
const rabbitMQConnection = new RabbitMQConnection();
module.exports = rabbitMQConnection;
