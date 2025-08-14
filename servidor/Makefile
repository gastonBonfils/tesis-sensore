.PHONY: run

# # comandos para db # este no se porque esta descomentado, pero qeuda por las duads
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


all:
	@sudo docker -f docker-compose-molinos.yml compose up --build -d

kill-all:
	@sudo docker -f docker-compose-molinos.yml compose down

# Sockets
compose-sock:
	@sudo docker compose  -f docker-compose-molinos.yml up --build -d socket
	
slow-logs:
	@sudo docker logs -f --tail=1000 socket

logs: 
	@tail -f ./sockets_logs/socket_logger.log


### Ajustes
ajutes-update:
	@sudo docker cp src/sockets/offsets socket:/code/src/sockets/

# Back
compose-back:
	@sudo docker compose  -f docker-compose-molinos.yml up --build -d backend-molinos

back-logs:
	@sudo docker logs -f --tail=1000 backend-molinos


# Front
compose-front:
	@sudo docker compose up -f docker-compose-molinos.yml --build -d frontend

front-logs:
	@sudo docker logs -f frontend

run-local-front: #3003 por las dudas para que no choque con el otro
	@npm run dev -- --port 3003  --host
