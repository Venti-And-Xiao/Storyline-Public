@echo off
pip install -r requirements.txt
cd server
start flask run
cd ..
cd sakai-ng
start ng serve