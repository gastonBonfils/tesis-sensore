/**
*   @file Manejo_Tiempo.cpp
*   @brief Libreria para el manejo del tiempo
*   @details Esta libreria facilita la configuracion de la fechay hora mediante implementacion de ntp, ademas de proveer dicho dato ya en un formato configurado
*   @author Ignacion Montamat - Singls Andrés Matías
*   @version 2.0
*   @date   2024/08/14 
*/

#include "Manejo_Tiempo.h"
#include <cstdio>
#include <iostream>

/**
*   @brief Metodo que configura la fecha del RTC del hardware a la fecha actual, conectandose a un ntp
*
*   @param ntpServidor: const char con el nombre al servidor ntp
*   @param portServer: puerto del servidor, generalmente en los caso de configuracion de tiempo es el 123
*   @param eth: Puntero a una variable de tipo EthernetInterface para la configuracion del eth
*
*   @return Retorna un valor menor a 0 si ocurrio algun error, sino retorna un cero
*/
int configInitDate(const char *ntpServidor,int portServer,EthernetInterface *eth){
    //--Variables--
    printf("Probando con %s \n", ntpServidor);
    const time_t constCorrecion = (time_t)10800; //Correcion en ms para la fecha //-3 hs
    time_t timestamp;
    NTPClient ntp(eth);
    ntp.set_server(ntpServidor,portServer);
    timestamp = ntp.get_timestamp() - constCorrecion;

    printf("Hora 'obtenida'= %d\n", timestamp);

    set_time(timestamp);
    //En la linea de abajo casteo timesteam porque sino no me toma el signo de menos dado que inicialmente esta en formato time_t
    timestamp=(static_cast<int>(timestamp) > 0 )? true:false; //true si salio todo ok y false en caso de error
    printf("El casteo da: %d\n", timestamp );
    return timestamp;
}

/**
*   @brief Metodo usado para obtener y configurar el formato de la fecha,
*   un ejemplo de la configuracion resultante seria el siguiente: 2023-10-30 - 10:44:54
*
*   @param buffer: Array char de 20 posiciones donde se va a almacenar el formato de fecha
*/
void getDate(char *buffer){
    time_t seconds = time(NULL);
    strftime(buffer, 22, "%Y-%m-%d - %H:%M:%S", localtime(&seconds)); 
}


/**
*   @brief metodo que implementa logica de reconexion a ntp para obtener la hora, mientras no se obtenga la hora no se va a salir de este metodo
*   . El metodo cuenta con conexion a tres opciones de ntp en caso de que fallen dos de los ntp o uno
*
*   @param eth: Puntero a interfaz ethernet del tipo de variable EthernetInterface
*/
void conexionNtp(EthernetInterface *eth){
    // bool flag1=false;
    // while(flag1==false){ //Conexion ntp con tres opciones en caso de que alguna no funcione
    //     if(flag1==false)      flag1=(configInitDate("ntp.ign.gob.ar",123,eth)   == false) ? false : true; //NTP de Instituto Geográfico Nacional(IGN)
    //     else if(flag1==false) flag1=(configInitDate("ntp.inti.gob.ar",123,eth)  == false) ? false : true; //NTP del Inti Argentina
    //     else if(flag1==false) flag1=(configInitDate("time.windows.com",123,eth) == false) ? false : true; //NTP de Microsoft
    //     else if(flag1==false) flag1=(configInitDate("ar.pool.ntp.org", 123, eth) == false) ? false : true;            
    // }

    printf("Configurando hora...\n");
    //listamos los servidores con los que probamos, el orden esta en que tanto confio
    const char *ntp_servers[] = {
        "ntp.inti.gob.ar",
        "time.windows.com",
        "ar.pool.ntp.org",
        "ntp.ign.gob.ar",
    };
    const int num_servers = sizeof(ntp_servers) / sizeof(ntp_servers[0]);


    //luego mientras la hora no este configurada, iterammos sobre los servers
    bool horaConfigurada= false;
    while (!horaConfigurada) {
        for (unsigned int i = 0; i < num_servers; i++) {
            //no me gusta ese ternario pero lo dejo porque confio
            horaConfigurada = (configInitDate(ntp_servers[i],123,eth)   == false) ? false : true;
            if (horaConfigurada) {
                printf("se configuró la hora, breakeando\n"); //BORRAR
                break;
            };
        }
    }
}