# Dabbousi Optic

Site vitrine d'une opticienne : un front **React** (Vite) et une API **Django** (Django REST Framework).

- **Accueil** : grande photo, titre serif et animation d'entrée.
- **Horaires et adresse** : les horaires du jour sont mis en avant automatiquement.
- **Collection** : les montures viennent de l'API (`GET /api/montures/`) et se gèrent dans l'admin Django.
- **La maison** : un texte qui se colore mot à mot au défilement.
- **Atelier** : les services de la boutique.
- **Rendez-vous** : le formulaire envoie la demande à `POST /api/rendez-vous/`. Les demandes se suivent dans l'admin (nouveau, confirmé, annulé).

## Lancer en local

Prérequis : Python 3.11 ou plus récent, Node 20 ou plus récent.

### 1. API Django

```powershell
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env        # then set the values (DJANGO_DEBUG=1 for local development)
python manage.py migrate
python manage.py loaddata montures
python manage.py createsuperuser
python manage.py runserver 127.0.0.1:8000
```

L'admin se trouve sur http://127.0.0.1:8000/admin/.

### 2. Front React

```powershell
cd frontend
npm install
npm run dev
```

Le site s'ouvre sur http://localhost:5173. Vite relaie `/api` vers Django. Si Django tourne sur un autre port, définissez `API_URL`, par exemple `$env:API_URL="http://127.0.0.1:8010"`.

Si l'API ne répond pas, le front affiche quand même les quatre montures de démonstration.

## API

| Méthode | URL | Rôle |
|---|---|---|
| GET | `/api/montures/` | Montures visibles, dans l'ordre choisi dans l'admin |
| GET | `/api/creneaux/?date=AAAA-MM-JJ` | Heures encore libres ce jour-là, ou la raison pour laquelle le jour est fermé |
| POST | `/api/rendez-vous/` | Demande de rendez-vous (`nom`, `email`, `motif`, `date`, `heure` au format `HH:MM`, et en option `telephone`, `message`) |

Comment fonctionnent les créneaux :
- Ils durent 30 minutes (`SLOT_MINUTES`) et sont calculés à partir des **Horaires d'ouverture** et des **Jours de fermeture**, tous deux réglables dans l'admin.
- Une heure ne peut pas être réservée deux fois : c'est la base de données qui l'interdit, même quand deux personnes valident au même instant. Un rendez-vous annulé libère son heure.
- Les demandes sont limitées à 10 par heure et par visiteur. Derrière un proxy, réglez `NUM_PROXIES` sur le nombre de proxys placés devant Django.

## Notifications

À chaque nouveau rendez-vous, la boutique est prévenue :
- **par e-mail**, aux adresses de `SHOP_NOTIFY_EMAILS`. En développement, l'e-mail s'affiche dans la console Django.
- **par un webhook** (facultatif) : un POST JSON envoyé à `NOTIFY_WEBHOOK_URL`, par exemple un relais WhatsApp.

Si une notification échoue, l'erreur est inscrite dans le journal, mais le rendez-vous reste enregistré.

## Tests

```powershell
cd backend
.venv\Scripts\python manage.py test optique
```

## Mise en production

Les réglages se trouvent dans `backend/.env` (modèle : `backend/.env.example`, à ne jamais publier) :

- `DJANGO_DEBUG=0` : c'est la valeur par défaut, le debug ne s'active jamais par accident.
- `DJANGO_SECRET_KEY` : obligatoire hors debug, sinon Django refuse de démarrer.
- `DJANGO_ALLOWED_HOSTS` et `CORS_ALLOWED_ORIGINS` : les domaines du site.
- `NUM_PROXIES=1` derrière un nginx.
- `REDIS_URL` : seulement si l'API tourne sur plusieurs serveurs. Sinon, la limite anti-spam utilise un cache fichier partagé par les processus.
- Les réglages SMTP pour les e-mails.

Côté front, `npm run build` produit le dossier `frontend/dist` à servir.

## À remplacer avant la mise en ligne

- **Photos** : ce sont des photos d'illustration libres de droits (Wikimedia Commons, crédits sur `/credits.html`). Prévoyez une séance photo : la vitrine de face, la boutique vue de la porte, le comptoir, trois montures sur un même fond, des mains au travail et un détail.
- **Adresse** : seul « Centre-ville, Tunis » est indiqué, faute d'adresse fournie.
- **Horaires et prix** : ce sont des valeurs supposées (marquées `data-assumed` dans `frontend/src/App.jsx`). Les prix se modifient dans l'admin.
- **E-mail** : `bonjour@dabbousi-optic.example` est un exemple.

## Design

Le style suit l'image de référence : fond crème, titres en Instrument Serif, brun écaille et ambre. Les animations s'appuient sur le kit du skill « design-taste-frontend », copié dans `frontend/public/assets` :

- entrée du hero au chargement ;
- survols, appuis et soulignés qui se dessinent ;
- surlignage mot à mot de la section « La maison ».

Toutes les animations s'arrêtent quand le système demande moins d'animations (*prefers-reduced-motion*).
