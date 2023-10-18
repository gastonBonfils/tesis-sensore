#include "Manejo_Datos_Sd.h"

/*
*   @brief: Metodo que implementa un protocolo para guardar datos en un sd, dicho protocolo se usa en general cuando hay un corte de internet
*
*   @param nombreArchivoOriginal: Vector de caracteres que contiene la ruta con el nombre del archivo que va a contener los datos originales, ejemplo: "fs/miArchivo.txt"
*   @param nombreArchivoCopia: Vector de caracteres que contiene la ruta con el nombre del archivo que va a contener los datos copiados a partir del original y cada cierta cantidad
*                              de datos este archivo va a reemplazar al original para mantener los datos que se vayan recogiendo, ejemplo: "fs/miArchivoCopia.txt"
*   @param nDatosGuardados: Nro entero que indica cada cuantos datos quiero que el archivo copia reemplace al original
*/
void protocoloMemoriaSd(const char *nombreArchivoOriginal,const char *nombreArchivoCopia,const int nDatosGuardados){
    //--Variables--
    static int cont=-1; //Siempre dejar en un valor menor a cero esto es para que cree una copia al inicio del programa
    fstream  fich1,fich2;
    
    //--Abro los archivos--
    fich1=abrirArchivo(nombreArchivoOriginal);
    fich2=abrirArchivo(nombreArchivoCopia);

    //--Este If representa el PROTOCOLO a seguir para copiar los datos de un archivo a otro correctamente
    if(cont>=nDatosGuardados || cont<0){ //Si entro por primera vez a la funcion(cont<0) o ya llevo escribiendo mas de 10 datos(cont>=10)
        fich1.close();
        fich2.close();
        if(cont>0){ //La primera vez puede que los archivos no esten creados por lo cual estaria intentando borrar y renombrar archivos que no existe 
            borrarArchivo(nombreArchivoOriginal);
            renombrarArchivo(nombreArchivoCopia,nombreArchivoOriginal);
        }
        fich1=abrirArchivo(nombreArchivoOriginal);
        fich2=abrirArchivo(nombreArchivoCopia); 
        copiaArchivo(&fich1, &fich2);
        fflush(stdout);
        cont=0;   
        
        //--BORRAR, SOLO PARA VER DATOS-- 
        /*int length=tamArchivo(&fich2);
        char * buffer = new char [length];
        fich2.seekg(0,fich2.beg);
        fich2.read(buffer,length);
        cout<<buffer;
        delete[] buffer;
        fflush(stdout);*/
        //--------------------------------
    }
    fich2.seekg(0,fich2.end);                       
    fich2<< "Aqui va el dato"<<'\n'; //El "\n" es mucho muy importante es para diferenciar un dato de otro con un salto de linea
    cont++;

    //--Tecnicamente no hace falta porque se llama a los destructores automaticamente pero por las dudas--
    fich1.close();
    fich2.close(); 
}