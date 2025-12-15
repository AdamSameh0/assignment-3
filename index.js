const fs = require('fs')
const zlib = require('zlib')
const http = require('http')
// this to make matters easier not answering any question 
/* 
   every function needs to be called i commented them to not to bother me every time i make a change on the code you just need to uncomment it
   and all APIs i wrote them in one server
*/
console.log("---------------------------------------------------------------------------------------");
function toRead(filePath) {
    let read = fs.createReadStream(filePath, {
        encoding: "utf-8",
        highWaterMark: 64 * 1024
    })
    read.on('data', (chunck) => {
        console.log(chunck);
    })
}
// toRead("./file-to-read-by-createreadstream.txt")





console.log("---------------------------------------------------------------------------------------");




function copyAndWrite(filePathToRead, filePathToWrite) {
    let readStream = fs.createReadStream(filePathToRead, {
        encoding: "utf-8",
        highWaterMark: 64 * 1024
    })
    let writeStream = fs.createWriteStream(filePathToWrite)
    readStream.pipe(writeStream)
    writeStream.on('finish', () => {
        console.log("file copied succeffully");
    })
}
// copyAndWrite("./file-to-read-by-createreadstream.txt","./file-to-write-by-createwritestream.txt")



console.log("---------------------------------------------------------------------------------------");

function copyAndWriteAndCompress(filePathToRead, filePathToWrite) {
    let reading = fs.createReadStream(filePathToRead, {
        encoding: "utf-8",
        highWaterMark: 64 * 1024
    })
    let writing = fs.createWriteStream(filePathToWrite)
    reading.pipe(zlib.createGzip()).pipe(writing)
}
// copyAndWriteAndCompress("./readForCompressing.txt","./fileToWriteAndCompress.gz")

console.log("---------------------------------------------------------------------------------------");

let users = JSON.parse(fs.readFileSync("./users.json", "utf-8"))
const server = http.createServer((req, res) => {
    let { url, method } = req
    /*  Thats is listing to let you know what every API do

      1- an API that adds a new user to me users that are stored in a JSON file
    
      2- an API that updates an existing user's name or email by their ID
    
      3- an API that deletes a User by ID

      4- an API that gets all users from the JSON file

      5- an API that gets User by ID

      they are arranged as is wrote them
    */
    if (url == "/user" && method == "POST") {
        let userData
        req.on('data', (chunck) => {
            userData = JSON.parse(chunck)
        })
        req.on('end', () => {
            let exist = users.find((x) => {
                return x.email == userData.email
            })
            if (!userData.name || !userData.id || !userData.email) {
                res.write("All Data Is Required!!")
                res.end()
                return
            }
            if (exist) {
                res.write("Email Has Been Used Already")
                res.end()
                return
            }

            users.push(userData)
            fs.writeFileSync("./users.json", JSON.stringify(users))
            res.write(JSON.stringify(users))
            res.end()
        })

    } else if (url.startsWith("/user/id") && method == "PATCH") {
        let userData
        let splittor = url.split("/")
        let id = splittor[3]
        let exsist = users.find((x) => {
            return x.id == id
        })
        if (exsist) {
            let index = users.findIndex((x) => {
                return x.id == exsist.id // or id  explination : because if the id doesnt exsist code wont reach here so if it reached then id is found
            })
            req.on('data', (chunck) => {
                userData = JSON.parse(chunck)
            })
            req.on('end', () => {
                let { name, email } = userData
                if (name) {
                    users[index].name = name
                    fs.writeFileSync("./users.json", JSON.stringify(users))
                    res.write("Name Changed successfully")
                    res.end()
                    return
                } else if (email) {
                    users[index].email = email
                    fs.writeFileSync("./users.json", JSON.stringify(users))
                    res.write("email updated successfully")
                    res.end()
                    return
                } else {
                    res.write("YOU DIDNT ADD NAME OR EMAIL TO UPDATE!!")
                    res.end()
                    return
                }

            })
            return
        }
        res.write("user not found")
        res.end()
    } else if (url.startsWith("/user/id") && method == "DELETE") {
        let splittor = url.split('/')
        let id = splittor[3]
        let exist = users.find((x) => {
            return x.id == id
        })
        if (exist) {
            let index = users.findIndex((x) => {
                return x.id == exist.id
            })
            users.splice(index, 1)
            fs.writeFileSync("./users.json", JSON.stringify(users))
            res.write("user deleted successfully")
            res.end()
            return
        }
        res.write("user not found")
        res.end()
    } else if (url == "/user" && method == "GET") {
        res.write(JSON.stringify(users))
        res.end()
    } else if (url.startsWith("/user/id") && method == "GET") {
        let splittor = url.split("/")
        let id = splittor[3]
        let exsist = users.find((x) => {
            return x.id == id
        })
        if (exsist) {
            res.write(JSON.stringify(exsist))
            res.end()
            return
        }
        res.write("user not found")
        res.end()
    }
})

server.listen(3000, () => {
    console.log("server is running");

}) 
/*
            Essay questions

1 - Event Loop Is simply how javascript runs code or the proiority of who execute before who
but let me show you more details about how does javascript think and the output of what i wrote
javascript is moving like that :
|              |                   |                     |          
V              V                   V                     V
1-checking for any setTimeout or setInterval ready to execute
2-check the longRunningOperation and osOperations
3-wait
4-checking for any setImmdiate raedy to be executed
5-checking for any close server service
6-next Tick
 
thats how javascript runs now im gonna write PSEUDOCODE and checking the output according to the steps : 
|              |                   |                     |          
V              V                   V                     V
setTimeout(()=>{
    console.log("hello from setTimeout")
    },5000)
    const fs = require('fs')
    fs.readFile(any existing file , "utf-8",(err,data)=>{
        setImmediate(()=>{
            console.log("hello from setImmediate")
            })
        setTimeout(()=>{
    console.log("hello from setTimeout in fs module")
            },0)
        })
  const http = require('http')
  const server = http.createServer((req,res)=>{

  })
  server.listen(3000,()=>{
    console.log('server is running')
    })         
    setTimeout(()=>{
        server.close()
        console.log("server is closed")
        },8000)
  let timerOperation = []
  let longrunningoperation = []
  let  osOperation = []
    OUTPUT :
//    server is running
//    hello from setImmediate
//    hello from setTimeout in fs module
//    hello from setTimeout
//    server is closed

that explains what is event loop

------------------------------------------------------------------------------------

2 - after you write javascript code the architecture of nodejs takes the code into node[js](binding lib) after it, it
goes to v8 engine that make it node[c++] and that where LIBUV involves because after that step LIBUV take the code to 
because it deals with file system , pipe , streaming , DNS , so on...
and it also offer javascript multithread because javascript originally is single thread
------------------------------------------------------------------------------------

3 - Node.js deals with async stuff through a single-threaded Event Loop, the libuv thing, and a secret thread pool. 
It's built this way so it can do non-blocking I/O really well without getting stuck waiting for tasks to finish.
That's how Node.js handles async.

------------------------------------------------------------------------------------

4 - CallStack is a data structure which keeps track of function calls in our program here is a quick example :
  function first(){
  }
  function second(){
   first()  
  }
   function third(){
   second()
   }
   third()

   they will be like this like a stack im going to let you see how it executed on right and how the file 
   ended at the left whith steps like 1 2 3 :

   1 - main()          1 - first() will exit then
   2 - third()         2 - second() will exit then
   3 - second()        3 - third() will exit then
   4 - first()         4 - main() will exit
 
   we observe that last executed first to pop(exit) after executing (LIFO)

  The event queue stores callbacks waiting to run after asynchronous tasks finish


  The event loop is the mechanism that checks if the call stack is empty and then moves tasks from the event
   queue into the stack for execution

------------------------------------------------------------------------------------

5- a thread pool is the threads that been givin to javascript from libuv to make 
it mulitythread not single thread they are 4 threads by default however you can optimize
 it by : process.env.UV_THREADPOOL_SIZE = 5 (not recommended to make it high or low leave it by default as 4 threads)

 ------------------------------------------------------------------------------------
 6 -

Node.js deals with blocking code by doing it one step at a time, waiting for each part to finish. But for things that don't block,
 Node.js has an event loop. It sends tasks like input/output stuff to the system, so the program can keep going.
  When those tasks are done, the result comes back through callbacks, promises, or async/await.
   This way of doing things is what makes Node.js able to handle tons of connections.

     -------------bouns-------------

 let count = 0, candidate = null;
    for (let num of nums) {
        if (count === 0) {
            candidate = num;
        }
        count += (num === candidate) ? 1 : -1;
    }
    return candidate;
*/