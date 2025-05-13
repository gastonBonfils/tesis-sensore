.PHONY: run

run-local:
	python3 src/main_sockets.py

# # comandos para sockets
# remove-sockets:
# 	@sudo docker remove --force sockets-cont

# build-sockets:
# 	@sudo docker build -t sensore-sockets -f "configs/Dockerfile.socket" .

# run-sockets: remove-sockets build-sockets
# 	@sudo docker run  --name sockets-cont  -d -p 45000:45000 --network my-network -v ~/Documentos/sockets_logs:/code/src/logs sensore-sockets


# # comandos para back
# remove-back:
# 	@sudo docker remove --force back-cont

# build-back:
# 	@sudo docker build -t sensore-back -f "configs/Dockerfile.back" .  

# run-back: remove-back build-back
# 	@sudo docker run  --name back-cont  -d --network my-network  -p 8000:8000 sensore-back


# # comandos para db
old-remove-db:
	@sudo docker remove --force my-mysql

# # Prepara la db (incluye la docker network)
# setup-db: remove-db
# 	@sudo docker network  create --driver bridge --subnet 172.20.0.0/16 my-network || true
# 	@sudo docker run -p 3309:3309 --name my-mysql  -e MYSQL_ROOT_PASSWORD=2025sensore_lrsr -e MYSQL_DATABASE=sensore -v my-db-volume:/var/lib/mysql --network my-network  -d mysql:latest 

# borra las imagenes viejas de docker
remove-old:
	@sudo docker image prune

# # correr todos los containers
# all: setup-db run-sockets run-back

# # matar todo
# kill-all-old: remove-sockets remove-db remove-back
# 	@sudo docker network rm my-network


# correr un cliente falso
fake-client:
	@python3 "tests/fakeClients/fakeClientBetter.py"

## Comandos para ver logs
# slow-logs:
# 	@sudo docker logs -f --tail=1000 sockets-cont

# back-logs:
# 	@sudo docker logs -f --tail=1000 back-cont

# logs:
# 	@tail -f ~/Documentos/sockets_logs/socket_logger.log

# levantar-pag:
# 	@autossh -R lrsr-sensores:80:localhost:8080 serveo.net

# molino-1:
# 	@tail -f ~/Documentos/sockets_logs/socket_logger.log | grep -E "INFO.*b'01"

all:
	@sudo docker compose up --build -d

kill-all:
	@sudo docker compose down

back-logs:
	@sudo docker logs -f --tail=1000 backend

slow-logs:
	@sudo docker logs -f --tail=1000 socket

logs: 
	@tail -f ./sockets_logs/socket_logger.log

compose-build:
	@sudo docker compose up --build -d

compose-kill:
	@sudo docker compose down

compose-back:
	@sudo docker compose up --build -d backend

compose-sock:
	@sudo docker compose up --build -d socket
	
compose-back-logs:
	@sudo docker logs -f backend

compose-sock-logs:
	@sudo docker logs -f socket