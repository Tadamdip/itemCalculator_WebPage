import { auth, db, signInWithEmailAndPassword, createUserWithEmailAndPassword, onAuthStateChanged, doc, setDoc, getDoc } from './firebase-config.js';

//To control the login/signup modal
document.addEventListener('DOMContentLoaded', function() {
    const loginBtn = document.querySelector('.log');
    const signupBtn = document.getElementById('signupBtn');
    const loginModal = document.getElementById('loginModal');
    const signupModal = document.getElementById('signupModal');
    const closeLogin = document.getElementById('closeLogin');
    const closeSignup = document.getElementById('closeSignup');
    const profileSection = document.getElementById('profileSection');
    
    // Get forms
    const loginForm = document.getElementById('loginForm');
    const signupForm = document.getElementById('signupForm');

    loginBtn.addEventListener('click', () => {              //hide the login form if click anywhere
        loginModal.style.display = 'block';
    });

    signupBtn.addEventListener('click', () => {
        signupModal.style.display = 'block';
    });

    closeLogin.addEventListener('click', () => {
        loginModal.style.display = 'none';
    });

    closeSignup.addEventListener('click', () => {
        signupModal.style.display = 'none';
    });

    window.addEventListener('click', (e) => {
        if (e.target === loginModal) loginModal.style.display = 'none';
        if (e.target === signupModal) signupModal.style.display = 'none';
    });

    // Form validation and submission
    loginForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        const email = this.querySelector('input[name="email"]').value;
        const password = this.querySelector('input[name="password"]').value;
        const errorDiv = document.getElementById('loginError');
        
        if (email && password) {
            try {
                await signInWithEmailAndPassword(auth, email, password);
                loginModal.style.display = 'none';
                document.querySelector('.ult').style.display = 'none';
                if(errorDiv) errorDiv.textContent = '';
                // onAuthStateChanged will handle profile population
            } catch (error) {
                if(errorDiv) errorDiv.textContent = error.message;
                else alert(error.message);
            }
        } else {
            alert('Please fill in all fields');
        }
    });

    signupForm.addEventListener('submit', async function(e) {        //handling if they're not filled fields
        e.preventDefault();
        const username = this.querySelector('input[name="username"]').value;
        const email = this.querySelector('input[name="email"]').value;
        const password = this.querySelector('input[name="password"]').value;
        const errorDiv = document.getElementById('signupError');
        
        if (username && email && password) {
            try {
                const userCredential = await createUserWithEmailAndPassword(auth, email, password);
                // Save the initial profile locally to be synced to firestore
                playerStats.username = username;
                await setDoc(doc(db, "users", userCredential.user.uid), {
                    username: username,
                    equippedItems: equippedItems,
                    playerStats: playerStats
                });
                
                signupModal.style.display = 'none';
                document.querySelector('.ult').style.display = 'none';
                if(errorDiv) errorDiv.textContent = '';
                // onAuthStateChanged will handle UI progression
            } catch (error) {
                if(errorDiv) errorDiv.textContent = error.message;
                else alert(error.message);
            }
        } else {
            alert('Please fill in all fields');
        }
    });

    // Handle authentication state changes
    onAuthStateChanged(auth, async (user) => {
        if (user) {
            // User is signed in
            try {
                const docRef = doc(db, "users", user.uid);
                const docSnap = await getDoc(docRef);
                
                if (docSnap.exists()) {
                    const data = docSnap.data();
                    if (data.username) playerStats.username = data.username;
                    if (data.equippedItems) equippedItems = data.equippedItems;
                    if (data.playerStats) playerStats = data.playerStats;
                    
                    showProfileSection(data.username || user.email.split('@')[0]);
                    updatePlayerStats();
                } else {
                    showProfileSection(user.email.split('@')[0]);
                }
            } catch (error) {
                console.error("Error fetching user data:", error);
            }
        } else {
            // User is signed out
            profileSection.style.display = 'none';
            document.querySelector('.ult').style.display = 'block';
        }
    });

    // Function to show profile section
    function showProfileSection(username) {
        document.querySelector('.ult').style.display = 'none';
        document.getElementById('profileUsername').textContent = username;
        
        // Show both buttons after successful login/signup
        document.getElementById('continueToInventory').style.display = 'inline-block';
        document.getElementById('seeStatsAndDashboard').style.display = 'inline-block';
    }

    // Handle continue button to show item dashboard
    document.getElementById('continueToInventory').addEventListener('click', function() {
        profileSection.style.display = 'none';
        document.getElementById('itemDashboard').style.display = 'block';
        loadItems();
    });

    // to see the dashboard
    document.getElementById('seeStatsAndDashboard').addEventListener('click', function () {
        // Hide inventory section if open
        document.getElementById('itemDashboard').style.display = 'none';
    
        // Show the profile section
        profileSection.style.display = 'block';
    });

    // Sample items data
    const itemsDatabase = {
        helmets: [
            { id: 1, name: "Level 1 Helmet", armor: 80, image: "../itemCalculator/Items/helmet-level-1.png" },
            { id: 2, name: "Level 2 Helmet", armor: 150, image: "../itemCalculator/Items/helmet-level-2.png" },
            { id: 3, name: "Level 3 Helmet", armor: 230, image: "../itemCalculator/Items/helmet-level-3-removebg-preview.png" }
        ],
        vests: [
            { id: 4, name: "Level 1 Vest", armor: 100, image: "../itemCalculator/Items/vest-level-1.png" },
            { id: 5, name: "Level 2 Vest", armor: 190, image: "../itemCalculator/Items/vest-level-2.png" },
            { id: 6, name: "Level 3 Vest", armor: 250, image: "../itemCalculator/Items/vest-level-3.png" }
        ],
        weapons: [
            { id: 7, name: "M416", damage: 41, image: "../itemCalculator/Items/weapons-m416.png" },
            { id: 8, name: "AKM", damage: 49, image: "../itemCalculator/Items/weapons-akm.png" },
            { id: 9, name: "AWM", damage: 71, image: "../itemCalculator/Items/weapons-awm.png" },
            { id: 10, name: "UMP", damage: 35, image: "../itemCalculator/Items/weapons-ump.png" },
            { id: 11, name: "Shotgun", damage: 60, image: "../itemCalculator/Items/weapon-ShotgunDBS.png" }
        ],
        throwable: [
            { id: 12, name: "Frag Grenade", damage: 82, image: "../itemCalculator/Items/Grenade-PNG.png" }, 
            { id: 13, name: "Smoke Grenade", damage: 0, image: "../itemCalculator/Items/SmokeBomb.png" },
            { id: 14, name: "Stun Grenade", damage: 0, image: "../itemCalculator/Items/Stun-grenaade.png" },
            { id: 15, name: "Molotov Cocktail", damage: 40, image: "../itemCalculator/Items/Molotov.png" }
        ]
    };

    let equippedItems = {
        helmet: null,
        vest: null,
        primaryWeapon: null,
        secondaryWeapon: null,
        grenades: []
    };

    let playerStats = {
        level: 1,
        experience: 0,
        health: 100,
        stamina: 100,
        armor: 10,
        damage: 20
    };

    function updatePlayerStats() {
        document.getElementById('playerHealth').textContent = playerStats.health;
        document.getElementById('playerStamina').textContent = playerStats.stamina;
        document.getElementById('playerArmor').textContent = playerStats.armor;
        document.getElementById('playerDamage').textContent = playerStats.damage;
        document.getElementById('playerExperience').value = playerStats.experience;

        // Update progress bar values
        document.getElementById('playerHealthProgress').value = playerStats.health; // Assuming ID for health progress bar
        document.getElementById('playerStaminaProgress').value = playerStats.stamina; // Assuming ID for stamina progress bar
        document.getElementById('playerArmorProgress').value = playerStats.armor; // Assuming ID for armor progress bar
        document.getElementById('playerDamageProgress').value = playerStats.damage; // Assuming ID for damage progress bar
    }

    function loadItems() {              //to load the item in the item-grid
        document.querySelectorAll('.item-grid').forEach(grid => {
            grid.innerHTML = '';
        });

        const helmetGrid = document.querySelector('.item-category:nth-child(1) .item-grid');
        itemsDatabase.helmets.forEach(helmet => {
            helmetGrid.innerHTML += createItemCard(helmet, 'helmet');
        });

        const vestGrid = document.querySelector('.item-category:nth-child(2) .item-grid');
        itemsDatabase.vests.forEach(vest => {
            vestGrid.innerHTML += createItemCard(vest, 'vest');
        });

        const weaponGrid = document.querySelector('.item-category:nth-child(3) .item-grid');
        itemsDatabase.weapons.forEach(weapon => {
            weaponGrid.innerHTML += createItemCard(weapon, 'weapon');
        });

        const throwablesGrid = document.querySelector('.item-category:nth-child(4) .item-grid');
        itemsDatabase.throwable.forEach(throwable => {
            throwablesGrid.innerHTML += createItemCard(throwable, 'throwable');
        });
    }

    function createItemCard(item, type) {               //creating html every item-cars
        const statKey = type === 'weapon' || type === 'throwable' ? 'Damage' : 'Armor';
        const statValue = type === 'weapon' || type === 'throwable' ? item.damage : item.armor;

        return `
            <div class="item-card" data-type="${type}" data-id="${item.id}">
                <img src="${item.image}" alt="${item.name}">
                <h4>${item.name}</h4>
                <p>${statKey}: ${statValue}</p>
                <button class="equip-btn">Equip</button>
            </div>
        `;
    }

    
    document.addEventListener('click', function(e) {            //for equippings
        if (e.target.classList.contains('equip-btn')) {
            const itemCard = e.target.closest('.item-card');
            const itemType = itemCard.dataset.type;
            const itemId = itemCard.dataset.id;
            const itemName = itemCard.querySelector('h4').textContent;
            const itemStats = itemCard.querySelector('p').textContent;

            let equipped = false; 

            if (itemType === 'helmet' && !equippedItems.helmet) {
                equippedItems.helmet = { id: itemId, name: itemName, stats: itemStats };
                equipped = true;
            } else if (itemType === 'vest' && !equippedItems.vest) {
                equippedItems.vest = { id: itemId, name: itemName, stats: itemStats };
                equipped = true;
            } else if (itemType === 'weapon' && !equippedItems.primaryWeapon ) {
                equippedItems.primaryWeapon = { id: itemId, name: itemName, stats: itemStats };
                equipped = true;
            } else if (itemType === 'weapon'){
                alert("You can only equip one weapon");
            } else if (itemType === 'throwable' && equippedItems.grenades.length < 2) {
                equippedItems.grenades.push({ id: itemId, name: itemName, stats: itemStats });
                equipped = true;
            } else {
                alert(`You can only equip one ${itemType === 'weapon' ? 'weapon' : itemType}.`);
            }

            if (equipped) { 
                let totalArmor = 0;
                let totalDamage = 0;

                if (equippedItems.helmet) {
                    totalArmor += parseInt(equippedItems.helmet.stats.split(': ')[1]);
                }
                if (equippedItems.vest) {
                    totalArmor += parseInt(equippedItems.vest.stats.split(': ')[1]);
                }

                if (equippedItems.primaryWeapon) {
                    totalDamage += parseInt(equippedItems.primaryWeapon.stats.split(': ')[1]);
                }
                if (equippedItems.secondaryWeapon) {
                    totalDamage += parseInt(equippedItems.secondaryWeapon.stats.split(': ')[1]);
                }
                equippedItems.grenades.forEach(grenade => {
                    totalDamage += parseInt(grenade.stats.split(': ')[1]);
                });

                updatePlayerStatsFromEquipment(totalArmor, totalDamage);

                e.target.textContent = 'Equipped';
                e.target.classList.add('equipped');
                setTimeout(() => {
                    e.target.textContent = 'Equip';
                    e.target.classList.remove('equipped');
                }, 1000);
            }
        }
    });

    function updatePlayerStatsFromEquipment(armor, damage) {
        playerStats.health = 100 + Math.floor(armor * 0.1);
        playerStats.armor = 10 + Math.floor(armor);
        playerStats.damage = 20 + Math.floor(damage);
        updatePlayerStats();
    }

    // Initialize player stats
    updatePlayerStats();

    // Attach listener to the submitSelectionButton
    const submitSelectionButton = document.getElementById('submitSelectionButton');
    if (submitSelectionButton) {
        submitSelectionButton.addEventListener('click', async () => {
            const user = auth.currentUser;
            if (user) {
                try {
                    await setDoc(doc(db, "users", user.uid), {
                        equippedItems: equippedItems,
                        playerStats: playerStats
                    }, { merge: true });
                    alert("Items successfully saved to the cloud!");
                } catch (error) {
                    console.error("Error saving data:", error);
                    alert("Failed to save to cloud.");
                }
            } else {
                alert("You need to be logged in to save.");
            }
        });
    }

});