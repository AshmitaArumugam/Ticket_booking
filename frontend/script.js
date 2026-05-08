// ================= SEARCH =================

function searchBuses(){

    let from =
        document.getElementById("fromCity").value;

    let to =
        document.getElementById("toCity").value;

    let date =
        document.getElementById("travelDate").value;

    localStorage.setItem("from", from);

    localStorage.setItem("to", to);

    localStorage.setItem("date", date);

    window.location.href = "buses.html";
}

// ================= BUS DATA =================

let buses = [

    {
        name:"INDO CANADIAN EXPRESS",
        type:"AC Sleeper",
        time:"23:55 → 07:15",
        price:"829"
    },

    {
        name:"ZingBus Plus",
        type:"AC Sleeper",
        time:"21:00 → 05:50",
        price:"1008"
    },

    {
        name:"Gola Bus Service",
        type:"Non-AC Sleeper",
        time:"20:15 → 04:10",
        price:"799"
    },

    {
        name:"Orange Travels",
        type:"AC Seater",
        time:"22:30 → 06:00",
        price:"950"
    },

    {
        name:"KPN Travels",
        type:"Non-AC Seater",
        time:"21:45 → 05:30",
        price:"700"
    }

];

// ================= LOAD BUSES =================

function loadBuses(data){

    let busList =
        document.getElementById("busList");

    if(!busList){

        return;
    }

    let html = "";

    data.forEach(function(bus){

        html += `

        <div class="bus-card">

            <div class="bus-left">

                <h2>${bus.name}</h2>

                <p>${bus.type}</p>

                <h3>${bus.time}</h3>

            </div>

            <div class="price-section">

                <h1>₹${bus.price}</h1>

                <button class="select-btn"
                        onclick="openSeats()">

                    SELECT SEATS

                </button>

            </div>

        </div>

        `;
    });

    busList.innerHTML = html;
}

// ================= FILTER =================

function filterBus(type){

    let filtered =
        buses.filter(bus =>
            bus.type.includes(type)
        );

    loadBuses(filtered);
}

// ================= PAGE LOAD =================

window.onload = function(){

    let routeText =
        document.getElementById("routeText");

    if(routeText){

        let from =
            localStorage.getItem("from");

        let to =
            localStorage.getItem("to");

        routeText.innerHTML =
            from + " → " + to;
    }

    loadBuses(buses);
}

// ================= OPEN SEATS =================

function openSeats(){

    window.location.href = "seats.html";
}

// ================= SEAT SELECT =================

function selectSeat(seat){

    if(seat.classList.contains("booked")){

        return;
    }

    seat.classList.toggle("selected");
}

// ================= CONTINUE =================

function continueBooking(){

    window.location.href = "booking.html";
}