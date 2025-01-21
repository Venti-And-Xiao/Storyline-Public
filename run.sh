#!/bin/bash
pip install -r requirements.txt
cd server
flask run &
cd ..
cd sakai-ng
ng serve &
wait