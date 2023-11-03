#include "mbed.h"
#include <fstream>

void renameFile(const char *,const char *,bool);
void deleteFile(const char *,bool);
int sizeFile(fstream *);
void copyFile(fstream *,fstream *);
fstream openFile(const char *,bool);
void protocolCopyFile(const char *,const char *,fstream *,fstream *,bool);
