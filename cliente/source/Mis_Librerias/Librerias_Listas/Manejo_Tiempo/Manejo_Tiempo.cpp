#include "Manejo_Tiempo.h"
#include <cstdio>


/**
*   @brief Metodo que configura la fecha actual del RTC del hardware conectandose a un ntp
*
*   @param ntpServidor: const char con el nombre al servidor ntp
*   @param portServer: puerto del servidor, generalmente en los caso de configuracion de tiempo es el 123
*   @param eth: Puntero a una variable de tipo EthernetInterface para la configuracion del eth
*
*   @return Retorna un valor menor a 0 si ocurrio algun error, sino retorna un cero
*/
int configInitDate(const char *ntpServidor,int portServer,EthernetInterface *eth){
    //--Variables--
    const time_t constCorrecion = (time_t)10800; //Correcion en ms para la fecha
    time_t timestamp;
    if(0 == eth->connect()){
        NTPClient ntp(eth);
        ntp.set_server(ntpServidor,123);
        timestamp = ntp.get_timestamp() - constCorrecion;
        set_time(timestamp);
        timestamp=timestamp > 0 ? true:false; //0 si salio todo ok y -1 en caso de error
    }else timestamp=false; //para mas redundancia por las dudas
    eth->disconnect();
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