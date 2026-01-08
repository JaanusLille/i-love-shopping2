package com.wolfram.service;

import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private final JavaMailSender mailSender;

    public EmailService (JavaMailSender mailSender){
             this.mailSender = mailSender;

        }
        
         // this.mailer = mailer;
        //  }

    public void sendSimpleEmail(String to, String subject, String text) {
        //  Where is adressaat? 

        SimpleMailMessage message = new SimpleMailMessage();
        // Must change email Later 
        message.setFrom("TESTEMAIL@gmail.com");     
        message.setTo(to);
        message.setSubject(subject);
        message.setText(text);
        mailSender.send(message);
// 
    }
}




