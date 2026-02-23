const mongoose=require('mongoose');

const username="Ojasvi2111dbuser";
const password="Ojasvi2111dbuser";

const DBconnect=async (params) => {
    try {
        const connect=await mongoose.connect(`mongodb+srv://${username}:${password}@cluster0.jfejaiu.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`);

        console.log('DB connected');
    } catch (error) {
        console.error(`Error: ${error}`);
        
    }
}

module.exports=DBconnect;