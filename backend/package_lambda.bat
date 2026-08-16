@echo off
echo Creating Lambda deployment package...

REM Create a clean directory
if exist lambda_package rd /s /q lambda_package
mkdir lambda_package

REM Install dependencies
pip install -r requirements.txt -t lambda_package

REM Copy your code
copy main.py lambda_package\
copy lambda_function.py lambda_package\

REM Create zip file
cd lambda_package
tar -a -c -f ..\roast-my-project-lambda.zip *
cd ..

echo Done! Upload roast-my-project-lambda.zip to Lambda
