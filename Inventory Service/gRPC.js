const server = new grpc.Server();
const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const packageDefinition = protoLoader.loadSync('service.proto', {
    keepCase: true,
    longs: String,
    enums: String,
    defaults: true,
    oneofs: true
});
const myProto = grpc.loadPackageDefinition(packageDefinition);
server.addService(myProto.InventoryService.service, {
        CheckStock: (call, callback) => {
        console.log("طلب جايلي بخصوص المنتج رقم:", call.request.id);
        
        callback(null, { isAvailable: true, quantity: 50 }); 
    }
});

server.bindAsync('0.0.0.0:50051', grpc.ServerCredentials.createInsecure(), () => {
    console.log('Server running on port 50051');
});