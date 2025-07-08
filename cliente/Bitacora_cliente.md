# Bitacora exclusiva de cliente

## 08/07
Cuando hay MUCHOS datos pendientes (por ahora 300>) parece que el molino se clava borrando los datos viejos.  
El gran problema de esto es que el bichito deja de medir.  
No lo estaba viendo pero cuando tuvo qeu borrar con 265 datos pendientes, no llegó a desconectarse. Pero si llegó al limite de timeouts   

DESASTRE,
lo que hace el código de `deleteData` es que crea una copia de los datos que quedan por enviar y borra la vieja.  
Ejemplo visiual:  
Suponer:
- hay 15 datos pendientes
- se mandan 8
Archivo original:
```
1.
2.
3.
....
8. <- el cursor esta acá (creo)
9.
....
15.
```
Se copian de 9. a 15. y se borra el archivo original. Esto es O(n) PERO CON N DE LOS QUE QEUDAN POR MANDAR!!!!!  
Si tengo 350 datos (al rededor de 30 minutos), el cliente es desconectado por timeout de estar tanto tiempo copiando.  




## 07/07

Arranco formateando una sd de 8gb


ERROR con el SERVER: a veces la placa cuando la reinicias es mas rapida que el error de timeout del server. Por lo que tarda en reconectar  

### Ideas...
Pude guardar en un buffer la fecha de fallo, tambien podria guardar la fecha de arranque "verdadera", naturalmente se me ocurre:
- Al prender el cliente, guardar la fecha de arranque de medicion
- Cuando hay un error, guardar la fecha del fallo (y posiblemente la razon)
- Al reconectarse (o conectarse por primera vez) mandar la fecha "verdadera" de arranque y la fecha y razon del fallo

Ideas relacionadas a la SD:
- Existe la posibilidad de guardar datos previo a que se conecte a internet
    - Analizar bien en que caso serviria esto
        - no lo veo muy conveniente ya que la hora no estaría sincronizada
- Ver el tema de "guardar/leer" los datos "al reves" con el fin de mandar primero los mas recientes
    - La justificacion que nos importan mas los actuales
- Ver si el codigo tiene advertencias/medidas en caso que se llene la sd 
    - para usar sds mas chicas capaz no se, pero puede traer problemas 

Cosas a revisar/mejorar/corregir relacionadas a codigo:
- En el bucle de enviar datos viejos, ver bien el tema de una desconexión en una rafaga de reenvío
- Ver como se podrían mandar datos de control
- IMPORTANTE: la pagina web, el polling usa la fecha de "ultima medicion" no de ultima recibida, por lo que los datos viejos no se rellenan al menos que reinicies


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


## 03/07 cliente

tuve que hacer

```
mbep deploy
```

para que se bajen las librerias

### QUILOMBO PARA PRINTEAR

se ve que es un tema de permisos. Lo que me anda es hacer

```
sudo screen /dev/ttyACM0 9600
```

Para cerrar eso haces `Ctrl + A`, luego `K`

Para darme perimosos

```
sudo usermod -a -G dialout $USER
```