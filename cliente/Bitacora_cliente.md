# Bitacora exclusiva de cliente

## 07/07

Arranco formateando una sd de 8gb


ERROR con el SERVER: a veces la placa cuando la reinicias es mas rapida que el error de timeout del server. Por lo que tarda en reconectar

## 04/07
omggg

Quise agregar el .git acá pero anda medio para la bosta el mbed, me enojé  

A veces no anda el eth pero eso es problema mio, tengo que reconectarlo de la pared  

### Problema NTP
Se queda colgadisimo en el ntp, no parece tener un timeout.  

SOLUCION: en teoria el codigo probaba varios servidores pero por alguna razon del horror de los ternarios lo que pasaba 
era que se quedaba colgado probando sobre el mismo server que le tiraba error  
Mejorando el codigo ya pasa ese quilombiti

## Cosas importantes que observo

### Sockets
El senddata devuelve (o sea lo escribe en `resp`) cuantos caracteres (o bytes, tengo que ver bien) se enviaron
y en caso de fallo envia numero negativo


