import pyrebase

# Configuration Firebase
firebaseConfig = {
    "apiKey": "AIzaSyAmIE_HMy6UDErcuan21FWxnZoDHUMG5cA",
    "authDomain": "aura-lock-98fa8.firebaseapp.com",
    "databaseURL": "https://aura-lock-98fa8-default-rtdb.firebaseio.com/",  # URL de la Realtime Database
    "projectId": "aura-lock-98fa8",
    "storageBucket": "aura-lock-98fa8.appspot.com",
    "messagingSenderId": "505082105185",
    "appId": "1:505082105185:web:c68df5898fd51fb670c920",
    "measurementId": "G-17XZ8MRW1K"
}

# Initialisation Firebase
firebase = pyrebase.initialize_app(firebaseConfig)
auth = firebase.auth()
db = firebase.database()
storage = firebase.storage()

# Exemple de fonction pour envoyer des données à Firebase
def set_lock_status(status):
    # Mise à jour du statut de la porte (True = locked, False = unlocked)
    data = {"locked": status}
    db.child("lock_status").set(data)
    print(f"Statut de la porte mis à jour : {status}")

# Exemple de fonction pour récupérer le statut de la porte
def get_lock_status():
    status = db.child("lock_status").get()
    return status.val()

# Exemple d'utilisation
if __name__ == "__main__":
    # Pour définir le statut de la porte à "locked"
    set_lock_status(True)

    # Pour récupérer le statut de la porte
    status = get_lock_status()
    print(f"Statut actuel de la porte : {status}")
