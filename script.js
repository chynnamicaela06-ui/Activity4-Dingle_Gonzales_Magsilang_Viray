const container = document.getElementById("user-container");
const loading = document.getElementById("loading");
const count = document.getElementById("count");

let allUsers = [];
let sessionHistory = [];


async function fetchUsers(gender = "all") {
    container.innerHTML = "";
    loading.style.display = "block";

    try {
        let url = "https://randomuser.me/api/?results=10";
        if (gender !== "all") {
            url += `&gender=${gender}`;
        }

        const response = await fetch(url);
        const data = await response.json();

        allUsers = data.results;
        displayUsers(allUsers);

    } catch (error) {
        container.innerHTML = "<p>⚠️ Failed to load users.</p>";
    } finally {
        loading.style.display = "none";
    }
}


function openReplay() {
    if (sessionHistory.length === 0) {
        alert("No session history yet!");
        return;
    }
    document.getElementById("replay-modal").style.display = "flex";
    renderReplayList();
}

function renderReplayList() {
    const list = document.getElementById("replay-list");
    list.innerHTML = "";

    sessionHistory.forEach((user, index) => {
        const item = document.createElement("div");
        item.classList.add("replay-item");

        item.innerHTML = `
            <div style="display: flex; align-items: center; gap: 10px;">
                <img src="${user.picture}" style="width:40px; border-radius:50%;">
                <div>
                    <strong>${user.name}</strong><br>
                    <small>${user.country} • ${user.time}</small>
                </div>
            </div>
            <button class="delete-user-btn" onclick="deleteHistoryItem(event, ${index})">&times;</button>
        `;
        list.appendChild(item);
    });
}


function displayUsers(users) {
    container.innerHTML = "";
    count.innerText = `Showing ${users.length} users`;

    users.forEach(user => {
        const card = document.createElement("div");
        card.classList.add("card");

        const tags = generateTags(user);

        card.innerHTML = `
            <img src="${user.picture.large}">
            <h3>${user.name.first} ${user.name.last}</h3>
            <p>${user.email}</p>
            <p>${user.location.country}</p>
            <div class="tags">
                ${tags.map(tag => `<span class="tag">${tag}</span>`).join("")}
            </div>
        `;

        card.addEventListener("dblclick", () => {
            document.getElementById("popup").style.display = "flex";
            document.getElementById("popup-img").src = user.picture.large;
            document.getElementById("popup-name").textContent = `${user.name.first} ${user.name.last}`;
            document.getElementById("popup-email").textContent = user.email;
            document.getElementById("popup-country").textContent = user.location.country;
            document.getElementById("popup-tags").innerHTML = tags.map(tag => `<span class="tag">${tag}</span>`).join("");

            sessionHistory.push({
                name: `${user.name.first} ${user.name.last}`,
                country: user.location.country,
                picture: user.picture.large,
                time: new Date().toLocaleTimeString()
            });
        });

        container.appendChild(card);
    });
}


function searchUser() {
    const value = document.getElementById("search").value.toLowerCase();
    const filtered = allUsers.filter(user =>
        (`${user.name.first} ${user.name.last}`).toLowerCase().includes(value)
    );
    displayUsers(filtered);
}


function generateTags(user) {
    const tags = [];
    const country = user.location.country;
    if (["United States", "Canada", "Australia"].includes(country)) {
        tags.push("🌍 Explorer");
    } else {
        tags.push("🌏 Global Mind");
    }

    const age = user.dob.age;
    if (age < 25) tags.push("🔥 Young Energy");
    else if (age < 40) tags.push("⚡ Ambitious");
    else tags.push("🧠 Experienced");

    const randomTags = ["🎧 Music Lover", "💻 Tech Curious", "📸 Visual Thinker", "📚 Curious Learner", "☕ Coffee Person", "🎮 Gamer", "🏃 Active Lifestyle"];
    tags.push(randomTags[Math.floor(Math.random() * randomTags.length)]);
    return tags;
}


function deleteHistoryItem(event, index) {
    event.stopPropagation();
    sessionHistory.splice(index, 1);
    if (sessionHistory.length === 0) {
        document.getElementById("replay-modal").style.display = "none";
    } else {
        renderReplayList();
    }
}


document.getElementById("closeReplay").addEventListener("click", () => {
    document.getElementById("replay-modal").style.display = "none";
});


function toggleDark() {
    document.body.classList.toggle("dark");
}


const popup = document.getElementById("popup");
const closeBtn = document.getElementById("closePopup");

closeBtn.addEventListener("click", () => { popup.style.display = "none"; });
popup.addEventListener("click", (e) => {
    if (e.target === popup) { popup.style.display = "none"; }
});



function openRoulette() {
    if (allUsers.length === 0) return alert("Please load users first!");

    document.getElementById("roulette-modal").style.display = "flex";


    const content = document.getElementById("winner-content");
    content.innerHTML = `<div class="initial-msg">Ready to Spin?</div>`;

    const spinBtn = document.getElementById("spin-btn");
    spinBtn.innerText = "SPIN";
    spinBtn.disabled = false;
}

function closeRoulette() {
    document.getElementById("roulette-modal").style.display = "none";
}

function startSpinning() {
    const content = document.getElementById("winner-content");
    const spinBtn = document.getElementById("spin-btn");

    if (allUsers.length === 0) return alert("Load users first!");

    spinBtn.disabled = true;
    spinBtn.innerText = "Spinning...";

    let speed = 60;
    let spins = 0;
    let maxSpins = 25;

    function spinCycle() {

        const randomUser = allUsers[Math.floor(Math.random() * allUsers.length)];


        content.innerHTML = `
            <img src="${randomUser.picture.large}" class="roulette-avatar">
            <h4 class="roulette-name">${randomUser.name.first}</h4>
        `;

        spins++;


        if (spins < maxSpins) {

            if (spins > 18) speed += 35;
            setTimeout(spinCycle, speed);
        } else {

            finishRoulette(randomUser);
        }
    }

    spinCycle();
}

function finishRoulette(winner) {
    const content = document.getElementById("winner-content");
    const spinBtn = document.getElementById("spin-btn");


    content.innerHTML = `
        <div style="text-align: center;">
            <img src="${winner.picture.large}" class="roulette-avatar" style="border: 4px solid #78c3f5;">
            <p class="roulette-name"> ${winner.name.first} ${winner.name.last} </p>
            <p class="roulette-country">${winner.location.country}</p>
        </div>
    `;

    sessionHistory.push({
        name: `${winner.name.first} ${winner.name.last}`,
        country: winner.location.country,
        picture: winner.picture.large,
        time: "Roulette Pick"
    });


    spinBtn.disabled = false;
    spinBtn.innerText = "SPIN AGAIN";
}


document.addEventListener("DOMContentLoaded", () => {
    fetchUsers();
});