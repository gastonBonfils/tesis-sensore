#include "Manejo_Datos_Sd.h"
#include <cstdio>
#include <string>

/**
*   @brief: Metodo que implementa un protocolo para guardar datos en un sd, dicho protocolo se usa en general cuando hay un corte de internet
*
*   @param nombreArchivoOriginal: Vector de caracteres que contiene la ruta con el nombre del archivo que va a contener los datos originales, ejemplo: "fs/miArchivo.txt"
*   @param nombreArchivoCopia: Vector de caracteres que contiene la ruta con el nombre del archivo que va a contener los datos copiados a partir del original y cada cierta cantidad
*                              de datos este archivo va a reemplazar al original para mantener los datos que se vayan recogiendo, ejemplo: "fs/miArchivoCopia.txt"
*   @param nDatosGuardados: Nro entero que indica cada cuantos datos quiero que el archivo copia reemplace al original
*   @param dato: Vector char del dato que quiero guardar
*   @param mostrarMsj: Bandera para indicar si quiero(true) o no(false) que aparesca mensajes en la consola de si la operacion salio o no con exito
*/
void saveDataMemorySd(const char *nombreArchivoOriginal,const char *nombreArchivoCopia,const int nDatosGuardados,char *dato,bool mostrarMsj){
    //--Variables--
    static int cont=-1; //Siempre dejar en un valor menor a cero esto es para que cree una copia al inicio del programa
    fstream  fich1,fich2;
    
    //--Abro los archivos--
    fich1=openFile(nombreArchivoOriginal,mostrarMsj); 
    fich2=openFile(nombreArchivoCopia,mostrarMsj);

    //--Este If representa el PROTOCOLO a seguir para copiar los datos de un archivo a otro correctamente
    if(cont>=nDatosGuardados || cont<0){ //Si entro por primera vez a la funcion(cont<0) o ya llevo escribiendo mas de 10 datos(cont>=10)
        //agregar verificacion de try catch y que hacer en caso de error
        protocolCopyFile(nombreArchivoOriginal,nombreArchivoCopia,&fich1,&fich2,mostrarMsj);
        cont=0;
    }
    fich2.seekg(0,fich2.end);                       
    fich2<<dato<<'\n'; //El "\n" es mucho muy importante es para diferenciar un dato de otro con un salto de linea
    cont++;

    fich2.seekg(0,fich2.beg); 

    //--Tecnicamente no hace falta porque se llama a los destructores automaticamente pero por las dudas--
    fich1.close();
    fich2.close(); 
}


/**
*   @brief: Metodo que implementa un protocolo para extraer un datos de una sd
*
*   @param nombreArchivoOriginal: Vector de caracteres que contiene la ruta con el nombre del archivo que va a contener los datos originales, ejemplo: "fs/miArchivo.txt"
*   @param nombreArchivoCopia: Vector de caracteres que contiene la ruta con el nombre del archivo que va a contener los datos copiados a partir del original y cada cierta cantidad
*                              de datos este archivo va a reemplazar al original para mantener los datos que se vayan recogiendo, ejemplo: "fs/miArchivoCopia.txt"
*   @param contDatos: Nro entero que indica cada cuantos datos extraidos quiero que el archivo copia reemplace al original
*   @param linea: Puntero a string que va a contener el dato extraido 
*   @param mostrarMsj: Bandera para indicar si quiero(true) o no(false) que aparesca mensajes en la consola de si la operacion salio o no con exito
*/
void extractDataMemorySd(const char *nombreArchivoOriginal,const char *nombreArchivoCopia,const int contDatos,string *linea,bool mostrarMsj){
    //--Variables--
    static int cont=-1;
    fstream f1,f2,f3;

    //--Se abren los archivos y en caso de que no existan se crean
    f1=openFile(nombreArchivoOriginal,mostrarMsj); 
    f2=openFile(nombreArchivoCopia,mostrarMsj);
    f3=openFile("fs/Copia2.txt",mostrarMsj);

    if(sizeFile(&f1)<2 && sizeFile(&f2)<2) return; //Esto me indica que en realidad no hay datos para enviar
    if(cont>contDatos || cont<0){ //cont<0:Es para cuando entro por primera vez a la funcion
        protocolCopyFile(nombreArchivoOriginal,nombreArchivoCopia,&f1,&f2,mostrarMsj);
        cont=0;   
    }
    cont++;
    getline(f2,*linea); //Obtengo dato

    //--Copio todos los datos en otro archivo copia menos la linea que acabo de extraer de esa manera elimino el dato que quiero enviar de los registros de buffer
    while (f2.eof()!=true){
        char buff[85];
        f2.getline(buff,85); //NOTA: ES IMPORTANTE QUE SEA UN 85 EL TAMAÑO PQ SINO GENERA ERROR DEBIDO A QUE EL DATO ES MAYOR EN TAMAÑO A LA VARIABLE DONDE LO QUIERO
        if (f2.eof()==true) f3 << buff; //Si llego al final del archivo no le pongo el salto de linea
        else f3<< buff <<"\n"; 
    }

    //--Cierro Archivos(Tecnicamente no hace faltan los destructores pero por las dudas)--
    f1.close();
    f2.close();
    f3.close();
    deleteFile(nombreArchivoCopia,mostrarMsj);
    renameFile("fs/Copia2.txt",nombreArchivoCopia,mostrarMsj);
}

/**
*   @brief Metodo que convierte un vector float a string y añade la fecha que se pasa por argumento al final del string
*
*   @param data: Puntero a vector float que contiene los datos a convertir
*   @param buffer: Puntero a array de char que va a contener la conversion
*   @param tamData: Numero entero que representa el tamaño del array float
*   @param fecha: Puntero a array char que contiene la fecha
*/
void dataFormat(float *data,char *buffer,int tamData,char *fecha){
    char cadena[16];
    char *buff;
    string tmp;
    for(int i=0;i<tamData;i++){ //For para convertir float a string con dos decimales
        snprintf(cadena,5,"%.2f",data[i]);
        tmp+=cadena;
        tmp+=" - ";
    }
    tmp+=fecha; //Agrego fecha al final del dato
    strcat(buffer, tmp.c_str());
    fflush(stdout);
}

/**
*   @brief Metodo disponible solo dentro de esta biblioteca
*/
void addDataChain(string *tmp,float dato){
    char cadena[16];
    snprintf(cadena,5,"%.2f",dato);
    *tmp+=cadena;
    *tmp+=" - ";
    memset(cadena,0,sizeof(cadena));
}

/**
*   @brief Metodo que convierte un vector float a string y añade la fecha que se pasa por argumento al final del string
*
*   @param data: Puntero a vector float que contiene los datos a convertir
*   @param buffer: Puntero a array de char que va a contener la conversion
*   @param tamData: Numero entero que representa el tamaño del array float
*   @param fecha: Puntero a array char que contiene la fecha
*/
void dataFormat(float *data){
    char cadena[16];
    char buffPrueba[100];
    string tmp;

        tmp+=MiDato.id;
        tmp+=" - ";
        tmp+=MiDato.nroSeriaPlaca;
        tmp+=" - ";
        addDataChain(&tmp,2.0);
        addDataChain(&tmp,2.0);
        addDataChain(&tmp,2.0);
        addDataChain(&tmp,2.0);
        addDataChain(&tmp,2.0);
        addDataChain(&tmp,2.0);
        addDataChain(&tmp,2.0);
    tmp+=MiDato.fecha; //Agrego fecha al final del dato
    fflush(stdout);
    char buffEnviarPrueba[tmp.size()];
    for(int i=0;i<(sizeof(buffEnviarPrueba));i++) buffEnviarPrueba[i]=0; //Limpieza del buffer previametne creado
    strncat(buffEnviarPrueba, tmp.c_str(), tmp.size());
    printf("Tam Dato: %d\nDato Formato: %s\n-------------------------------------\n",sizeof(buffEnviarPrueba),buffEnviarPrueba);
    //printf("Tam Dato: %d\nDato Formato: %s\n-------------------------------------\n",tmp.size(),tmp.c_str());
        
        fflush(stdout);
}

