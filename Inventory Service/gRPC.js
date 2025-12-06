const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const server = new grpc.Server();
const path = require('path');
const rabbitMQConnection = require('./rabbit');
const protoPath = path.join(__dirname, 'inventory.proto');
const packageDefinition = protoLoader.loadSync(protoPath, {
    keepCase: true,
    longs: String,
    enums: String,
    defaults: true,
    oneofs: true
});
const rabbit = async () => {
   await rabbitMQConnection.consume('order_created', (message) => {
        console.log('Received order created message:', message);
    });
}
rabbit();
server.bindAsync('0.0.0.0:50051', grpc.ServerCredentials.createInsecure(), () => {
    console.log('Server running on port 50051');
});