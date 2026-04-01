.PHONY: run

run-local:
	python3 src/main_sockets.py


### lo que esta comentado es que era cuando no usabamos docker compose
### Lo ideal es ignorarlo, pero queda por las dudas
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

molino-1:
	@tail -f ./sockets_logs/socket_logger.log | grep -E "b'01"

all:
	@sudo docker compose up --build -d

kill-all:
	@sudo docker compose down

# Sockets
compose-sock:
	@sudo docker compose up --build -d socket
	
slow-logs:
	@sudo docker logs -f --tail=1000 socket

logs: 
	@tail -f ./sockets_logs/socket_logger.log


### Ajustes
ajutes-update:
	@sudo docker cp src/sockets/offsets socket:/code/src/sockets/

# Back
compose-back:
	@sudo docker compose up --build -d backend

back-logs:
	@sudo docker logs -f --tail=1000 backend


# Front
compose-front:
	@sudo docker compose up --build -d frontend

front-logs:
	@sudo docker logs -f frontend

run-local-front: #3003 por las dudas para que no choque con el otro
	@npm run dev -- --port 3003  --host


test-local:
	@PYTHONPATH=.:./src pytest



# Define los paquetes que querés medir
PACKAGES := src/ajustes src/db

# Carpeta donde están los tests
TEST_DIR := $(addsuffix /tests,$(PACKAGES))

# Comando base
PYTEST := PYTHONPATH=. pytest 

# Reporte HTML
HTML_REPORT := --cov-report=html

MODULE_TEST_PAIRS := \
	"src/ajustes src/ajustes/tests" \
	"src/db src/db/tests_db" \
	"src/backend/routes src/backend/routes/test"


coverage-pairs:
	@modules=""
	@tests=""
	@for pair in $(MODULE_TEST_PAIRS); do \
	    module=$$(echo $$pair | cut -d' ' -f1); \
	    testdir=$$(echo $$pair | cut -d' ' -f2); \
	    modules="$$modules --cov=$$module"; \
	    tests="$$tests $$testdir"; \
	done; \
	echo "Running coverage for modules: $$modules"; \
	$(PYTEST) $$modules $$tests $(HTML_REPORT)