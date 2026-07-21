const WebSocket=require("ws");

const w=new WebSocket.Server({
    host:"0.0.0.0",
    port:3000
});

let waiting=[];

console.log("Server running on 192.168.4.84:3000");

w.on("connection",ws=>{

    console.log("Connected");

    ws.peer=null;

    if(waiting.length){

        const peer=waiting.shift();

        ws.peer=peer;
        peer.peer=ws;

        peer.send(JSON.stringify({start:true}));

        console.log("Matched");

    }else{

        waiting.push(ws);

        console.log("Waiting...");

    }

    ws.on("message",msg=>{

        if(
            ws.peer &&
            ws.peer.readyState===WebSocket.OPEN
        ){
            ws.peer.send(msg);
        }

    });

    ws.on("close",()=>{

        waiting=waiting.filter(x=>x!==ws);

        if(ws.peer){

            const peer=ws.peer;

            ws.peer=null;
            peer.peer=null;

            if(peer.readyState===WebSocket.OPEN){

                peer.send(JSON.stringify({
                    leave:true
                }));

                waiting.push(peer);

            }

        }

        console.log("Disconnected");

    });

    ws.on("error",err=>{
        console.log(err.message);
    });

});