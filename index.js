const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const app = express();
const port = process.env.PORT || 3000;



// Madilware----
app.use(cors());
app.use(express.json());


// firebase--token veryfication-
const admin = require("firebase-admin");

// const serviceAccount = require("./smart-deals-project-final-firebase-adminsdk-fbsvc-5cefc7b848.json");
// index.js
const decoded = Buffer.from(process.env.FIREBASE_SERVISE_KEY, "base64").toString("utf8");
const serviceAccount = JSON.parse(decoded);


admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});


// viryfication firebaseToken madilware---
const veryfyfirebaseToken= async (req,res,next)=>{
  // console.log("check", req.headers.authorization);
  if(!req.headers.authorization){
    return res.status(401).send({ message: "unauthorized access" });
  }
  const token = req.headers.authorization.split(' ')[1];
  // console.log("check only token",token)
  
  if(!token){
    // console.log('token cecked')
    return res.status(401).send({ message: "unauthorized access" });
  }

  try{
    const userinfo=await admin.auth().verifyIdToken(token);
    req.token_email=userinfo.email;
    console.log('user info', userinfo)
    next();
  }
  catch (error){
    // console.log('error',error)
    return res.status(401).send({ message: "unauthorized access" });
    
  }
  

  
}
// start--
app.get("/", (req, res) => {
  res.send("md nikel ali ");
});


const uri = `mongodb+srv://${process.env.Db_user}:${process.env.Db_pass}@cluster0.jquttsn.mongodb.net/?appName=Cluster0`;

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function run() {
  try {
    await client.connect();
    // database-----
    const smartdatabase = client.db("smartdatabase");

    // user database--
    const usercoll = smartdatabase.collection("users");

    // products database----
    const productscoll = smartdatabase.collection("products");

    // bidproducts database--
    const bidproductscoll = smartdatabase.collection("bids");

    //**************************************************************************** */

    // bidproducts api start************************************

    
    // my bids get api---
    app.get("/mybids", veryfyfirebaseToken, async (req, res) => {
      // console.log( req.token_email);
      const email = req.query.buyerEmail;
      const query = {};
      if (email) {

        if(email !=req.token_email){
          return res.status(403).send({message:'forbiddan access'})
        }
        query.buyerEmail = email;
      }
      const cursor = bidproductscoll.find(query);
      const result = await cursor.toArray();
      res.send(result);
    });


    // bidproducts post  api------use--
    app.post("/bids",  async (req, res) => {
      
      const bidproducts = req.body;
      const result = await bidproductscoll.insertOne(bidproducts);
      res.send(result);
    });

    // bids by products for get api----
    app.get("/bidbyproduct/:productid", veryfyfirebaseToken, async (req, res) => {
      const productid = req.params.productid;
      const quary = { productid: productid };
      const cursor = bidproductscoll.find(quary);
      const result = await cursor.toArray();
      res.send(result);
    });

    // bidsproducts delete api-------
    app.delete('/bids/:id',async(req,res)=>{
      const id=req.params.id;
      const query={_id:new ObjectId(id)};
      const result=await bidproductscoll.deleteOne(query);
      res.send(result)
    })
    // app.delete("/bids/:id", async (req, res) => {
    //   const id = req.params.id;
    //   const quary = { productId: id };
    //   const result = await bidproductscoll.deleteOne(quary);
    //   res.send(result);
    // });

    // *******************************************************************************

    // products api start-***********************************************************

    // myproduct get api---
    app.get('/myproduct', async(req,res)=>{
      const email=req.query.email;
      const query={};
      if(email){
        query.email=email;

      }
      const cursor=productscoll.find(query);
      const result=await cursor.toArray();
      res.send(result)
    })

    // resent products get api---use--
    app.get("/resentproducts", async (req, res) => {
      const cursor = productscoll.find().sort({ price: -1 }).limit(6);
      const result = await cursor.toArray();
      res.send(result);
    });

    // allproduct get--use--
    app.get("/products",  async (req, res) => {
      const cursor = productscoll.find();
      const result = await cursor.toArray();
      res.send(result);
    });

    // id product get api--
    app.get("/products/:id", async (req, res) => {
      const id = req.params.id;
      const quary = { _id: new ObjectId(id) };
      const result = await productscoll.findOne(quary);
      res.send(result);
    });

    //product- post---use--
    app.post("/products", veryfyfirebaseToken, async (req, res) => {
      console.log('in the headers',req.headers)
      const product = req.body;
      const result = await productscoll.insertOne(product);
      res.send(result);
    });

    // myproduct delete---
    app.delete("/myproduct/:id",veryfyfirebaseToken, async (req, res) => {
      const id = req.params.id;
      const quary = { _id: new ObjectId(id) };
      const result = await productscoll.deleteOne(quary);
      res.send(result);
    });

    // ***********************************************************

    // user api start--*****************************************

    // post--
    app.post("/users", async (req, res) => {
      const user = req.body;
      const email = req.body.email;
      const quary = { email: email };
      const exist = await usercoll.findOne(quary);
      if (exist) {
        res.send("user all radey exist");
      } else {
        const result = await usercoll.insertOne(user);
        res.send(result);
      }
    });

    // user delete--api--
    app.delete("/users/:id", async (req, res) => {
      const id = req.params.id;
      const quary = { _id: new ObjectId(id) };
      const result = await usercoll.deleteOne(quary);
      res.send(result);
    });

    // user get api--
    app.get("/users", async (req, res) => {
      const cursor = usercoll.find();
      const result = await cursor.toArray();
      res.send(result);
    });

    // user patch or update api----
    app.patch("/users/:id", async (req, res) => {
      const id = req.params.id;
      const user = req.body;
      const quary = { _id: new ObjectId(id) };
      const update = {
        $set: {
          name: user.name,
          email: user.email,
          age: user.age,
        },
      };

      //***********************************************************

      const result = await usercoll.updateOne(quary, update);
      res.send(result);
    });

    // await client.db("admin").command({ ping: 1 });
    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!"
    );
  } finally {
  }
}

run().catch(console.dir);

app.listen(port, () => {
  console.log(`this is port is ${port}`);
});
