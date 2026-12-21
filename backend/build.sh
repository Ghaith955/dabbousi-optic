#!/usr/bin/env bash
# Render build for the API: install, collect admin static files, migrate, default hours.
set -o errexit
pip install -r requirements.txt
python manage.py collectstatic --no-input
python manage.py migrate --no-input
python manage.py horaires_par_defaut
