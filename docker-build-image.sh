#!/bin/bash
docker system prune -f --volumes -a
docker rmi -f ila-spa-clientes:latest
docker build --progress=plain --no-cache -t ila-spa-clientes .
