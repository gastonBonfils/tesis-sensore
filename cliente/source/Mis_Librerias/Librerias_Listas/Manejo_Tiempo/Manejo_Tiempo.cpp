#include "Manejo_Tiempo.h"
#include "InterruptIn.h"
#include "Ticker.h"
#include <string>


/**
*   @brief Metodo para configurar el la fecha, hora y el inicio del ticke para la cuenta
*    de milisegundos entre segundos 
*
*   @param refSeg: Valor de referencia en segundos contando desde January 1, 1970 para setear la fecha y hora actuales o la que desee
*/
void configInitDate(int refSeg,Ticker *contMs){
    bool flag_aux=false;
    time_t seconds;
    char buffer[32];
    int seg=0;
    set_time(refSeg);  // Set RTC time to Wed, 28 Oct 2009 11:35:37
    while(flag_aux==false){
        seconds = time(NULL);
        strftime(buffer, 32, "%S\n", localtime(&seconds));
        seg=strtol(buffer,NULL,10);
        seconds = time(NULL);//Vuelvo a leer los segundos para ver si cambiaron
        strftime(buffer, 32, "%S\n", localtime(&seconds));
        if(seg!=strtol(buffer,NULL,10)){
            us_timestamp_t tUs=10000; //Tiempo cada cuanto se va a ejecutar la interrupcion, VER de no hardcodear y hacer que se pase por parametro
            contMs->attach_us(&contMiliSeconds,tUs);
            printf("Interrupcion sincronizada con los segundos\n");
            flag_aux=true;
        }
    }
}

/**
*   @brief Metodo usado para obtener y configurar el formato de la fecha y agregarle los milisegundos calculados
*   un ejemplo de la configuracion resultante seria el siguiente: 2023-10-30 - 10:44:54.925
*
*   @param buffer: Array de char donde se va a almacenar el formato de fecha
*   @param ms: entero que contiene milisegundos para agregar a la fecha, debe ser un valor entre 0 y 1000 dado que pasando los 1000 se incrementa los segundos
*/
void getDate(char *buffer,int ms){
    //--Variables--
    time_t seconds = time(NULL);

    //--Configuro el formato de la fecha en el buffer y convierto los milisegundos a string
    strftime(buffer, 24, "%Y-%m-%d - %H:%M:%S.", localtime(&seconds)); //El . al lado de %S es para separar segundos de milisegundos
    string tmp = to_string(ms);

    //--Agrego los digitos faltantes al string de milisegundos--
    if(tmp.size()==1) tmp.insert(0,"00"); 
    else if(tmp.size()==2) tmp.insert(0,"0");
    else if(tmp.size()==4){
        tmp.replace(0,1,"0"); //Reemplazo la primera poscion por un cero
        tmp.pop_back(); //Elimino el ultimo digito para que queden tres digitos
    }
    strcat(buffer, tmp.c_str());
}

/*
*   @brief Metodo usado por una ticker de un 1ms para contar 1000 ms, este metodo se incia apenas hay un cambio de segundos en la hora
*   para contar los milisegundos entre cada segundo que va pasando
*/
/*void contMiliSeconds(int *ms){
    *ms=*ms>=1000 ? *ms=0:*ms+1;
}*/