import express from 'express';
import path from 'path';
import { MongoClient, ObjectId } from 'mongodb';
import { connect } from 'http2';
import { console } from 'inspector';

const app = express();
const publicPath = path.resolve('public') // for css file load

app.set("view engine", "ejs");

const dbName='node-project';
const collectionName = "todo";
const url="mongodb://localhost:27017";
const client = new MongoClient(url);

const connection = async () =>{
    const connect = await client.connect()
    return await connect.db(dbName)
}

app.use(express.static(publicPath)); // for css file load
app.use(express.urlencoded({extended:false})); // this is middleware use for DB collection
 
app.get("/", async (req, resp) =>{
    const db = await connection();
    const collection = db.collection(collectionName);
    const result = await collection.find().toArray();
    resp.render("list",{result});
});

app.get("/add", async (req, resp) =>{
    resp.render("add");
});

app.post("/add", async (req, resp) =>{
    const db = await  connection();
    const collection = db.collection(collectionName);
    const result = collection.insertOne(req.body);
    if(result){
        resp.redirect("/");
    }else{
        resp.redirect("/add");
    }
});

app.get("/update/:id", async (req, resp) =>{
    const db = await  connection();
    const collection = db.collection(collectionName);
    const result = await collection.findOne({_id:new ObjectId(req.params.id)});
    resp.render("update",{result});
});

app.post("/update/:id", async (req, resp) =>{
    const db = await  connection();
    const collection = db.collection(collectionName);
    const filter = {_id:new ObjectId(req.params.id)};
    const updateData = {$set:{title:req.body.title, description:req.body.description}}
    const result = await collection.updateOne(filter, updateData);
    if(result){
        resp.redirect("/");
    }else{
        resp.send("some error");
    }
});

app.get("/delete/:id", async (req, resp) =>{
    const db = await  connection();
    const collection = db.collection(collectionName);
    const result = collection.deleteOne({_id:new ObjectId(req.params.id)});
    if(result){
        resp.redirect("/");
    }else{
        resp.send("some error");
    }
});


app.post("/multi-delete", async (req, resp) =>{
    const db = await  connection();
    const collection = db.collection(collectionName);

    let selectedTask = undefined;
    if(Array.isArray(req.body.selected_task)){

        selectedTask =  req.body.selected_task.map((id) => new ObjectId(id));

    }else{

        selectedTask = [new ObjectId(req.body.selected_task)]
    }
    
    const result = await collection.deleteMany({_id:{$in:selectedTask}})

   if(result){
        resp.redirect("/");
    }else{
        resp.send("some error");
    }
});

app.listen(3200);